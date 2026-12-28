import { createServer, request } from "node:http";

const PORT = 3000;
const INSTANCES = [3001, 3002];
const CHECK_INTERVAL_IN_MS = 2_000;
let current = 0;
let healthyInstances = INSTANCES;

async function isHealthy(port) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}`, {
      signal: AbortSignal.timeout(1_000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function checkInstances() {
  const results = await Promise.all(INSTANCES.map(isHealthy));
  healthyInstances = INSTANCES.filter((_, index) => results[index]);
}

setInterval(checkInstances, CHECK_INTERVAL_IN_MS);

function pickInstance() {
  const instance = healthyInstances[current % healthyInstances.length];
  current = current + 1;
  return instance;
}

const server = createServer((req, res) => {
  const port = pickInstance();

  const proxyRequest = request(
    {
      host: "127.0.0.1",
      port,
      path: req.url,
      method: req.method,
      headers: { ...req.headers, "x-forwarded-for": req.socket.remoteAddress },
    },
    (proxyResponse) => {
      res.writeHead(proxyResponse.statusCode ?? 502, {
        ...proxyResponse.headers,
        "x-served-by": String(port),
      });
      proxyResponse.pipe(res);
    },
  );

  proxyRequest.on("error", (error) => {
    console.error(`Instance ${port} failed: ${error.message}`);
    if (!res.headersSent) res.writeHead(502);
    res.end();
  });

  res.on("close", () => proxyRequest.destroy());
  req.pipe(proxyRequest);
});

server.listen(PORT, () =>
  console.log(`Load balancer on http://localhost:${PORT}`),
);
