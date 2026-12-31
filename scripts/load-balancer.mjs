import { createServer, request } from "node:http";
import { pipeline } from "node:stream";

export const PORTS = [3001, 3002];
const LISTEN_PORT = 3000;
const HOP_BY_HOP_HEADERS = ["connection", "keep-alive"];

export async function isHealthy(port, timeoutInMs = 1_000) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/health`, {
      signal: AbortSignal.timeout(timeoutInMs),
    });
    await response.body?.cancel();
    return response.ok;
  } catch {
    // Instância fora do ar é um resultado esperado do health check.
    return false;
  }
}

export function createLoadBalancer({
  ports = PORTS,
  checkIntervalMs = 2_000,
  checkTimeoutMs = 1_000,
  upstreamTimeoutMs = 30_000,
  shutdownTimeoutMs = 10_000,
} = {}) {
  const healthy = new Set();
  const failures = new Map(ports.map((port) => [port, 0]));
  let current = 0;
  let checkTimer;
  let stopping;

  async function checkInstances() {
    await Promise.all(
      ports.map(async (port) => {
        const failuresBefore = failures.get(port);
        const ok = await isHealthy(port, checkTimeoutMs);
        // Um check iniciado antes de uma falha não pode reviver a instância.
        if (failures.get(port) !== failuresBefore) return;
        if (ok) healthy.add(port);
        else healthy.delete(port);
      }),
    );
  }

  function scheduleCheck() {
    checkTimer = setTimeout(async () => {
      await checkInstances();
      if (!stopping) scheduleCheck();
    }, checkIntervalMs);
  }

  function pickInstance() {
    const available = ports.filter((port) => healthy.has(port));
    return available[current++ % available.length];
  }

  function reply(res, status, headers) {
    res.writeHead(status, headers).end();
  }

  function proxy(req, res, canRetry) {
    const port = pickInstance();
    if (port === undefined) {
      reply(res, 503, {
        "retry-after": String(Math.ceil(checkIntervalMs / 1_000)),
      });
      return;
    }

    const hasBody =
      Number(req.headers["content-length"]) > 0 ||
      req.headers["transfer-encoding"] !== undefined;
    let timedOut = false;

    const proxyRequest = request({
      host: "127.0.0.1",
      port,
      path: req.url,
      method: req.method,
      // Sem reuso de socket: um keep-alive vencido pareceria instância caída.
      agent: false,
      headers: {
        ...req.headers,
        connection: "close",
        "x-forwarded-for": req.socket.remoteAddress,
      },
    });
    const abort = () => proxyRequest.destroy();
    res.once("close", abort);

    proxyRequest.setTimeout(upstreamTimeoutMs, () => {
      timedOut = true;
      proxyRequest.destroy(new Error("upstream timeout"));
    });

    proxyRequest.on("response", (proxyResponse) => {
      const headers = { ...proxyResponse.headers, "x-served-by": String(port) };
      for (const name of HOP_BY_HOP_HEADERS) delete headers[name];
      res.writeHead(proxyResponse.statusCode ?? 502, headers);
      // Em caso de erro, pipeline destrói res: corpo truncado não vira sucesso.
      pipeline(proxyResponse, res, (error) => {
        if (error) console.error(`Instance ${port} response: ${error.message}`);
      });
    });

    proxyRequest.on("error", (error) => {
      res.off("close", abort);
      // Cliente desconectou: a instância não tem culpa.
      if (res.destroyed) return;
      console.error(`Instance ${port} failed: ${error.message}`);
      if (res.headersSent) return res.destroy();
      if (timedOut) return reply(res, 504);

      failures.set(port, failures.get(port) + 1);
      healthy.delete(port);
      const isSafeMethod = req.method === "GET" || req.method === "HEAD";
      if (canRetry && isSafeMethod && !hasBody) return proxy(req, res, false);
      reply(res, 502);
    });

    if (hasBody) req.pipe(proxyRequest);
    else proxyRequest.end();
  }

  const server = createServer((req, res) => {
    res.on("close", () => {
      // Upload interrompido: sem descartar o resto, a conexão fica presa.
      req.unpipe();
      req.resume();
      // Durante o shutdown, a conexão que ficou ociosa precisa ser fechada.
      if (!server.listening) server.closeIdleConnections();
    });
    proxy(req, res, true);
  });

  return {
    server,
    checkInstances,
    async start(port = LISTEN_PORT, host) {
      await checkInstances();
      if (stopping) return;
      await new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen(port, host, () => {
          server.off("error", reject);
          resolve();
        });
      });
      scheduleCheck();
    },
    stop() {
      stopping ??= new Promise((resolve) => {
        clearTimeout(checkTimer);
        const limit = setTimeout(
          () => server.closeAllConnections(),
          shutdownTimeoutMs,
        );
        server.close(() => {
          clearTimeout(limit);
          resolve();
        });
      });
      return stopping;
    },
  };
}

export function onShutdownSignal(shutdown) {
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, shutdown);
}

if (import.meta.main) {
  const balancer = createLoadBalancer();
  onShutdownSignal(() => balancer.stop());
  await balancer.start();
  console.log(`Load balancer on http://localhost:${LISTEN_PORT}`);
}
