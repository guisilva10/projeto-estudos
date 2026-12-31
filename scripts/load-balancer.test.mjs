import assert from "node:assert/strict";
import { once } from "node:events";
import { Agent, createServer, get, request } from "node:http";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { createLoadBalancer } from "./load-balancer.mjs";

async function fakeInstance(t, handle = (req, res) => res.end("ok")) {
  const instance = { requests: [], healthy: true, healthDelayInMs: 0 };
  instance.server = createServer(async (req, res) => {
    if (req.url === "/api/health") {
      const status = instance.healthy ? 200 : 503;
      await sleep(instance.healthDelayInMs);
      res.writeHead(status).end();
      return;
    }
    instance.requests.push({ method: req.method, headers: req.headers });
    handle(req, res);
  });
  instance.server.listen(0, "127.0.0.1");
  await once(instance.server, "listening");
  instance.port = instance.server.address().port;
  instance.kill = () => {
    instance.server.close();
    instance.server.closeAllConnections();
  };
  t.after(instance.kill);
  return instance;
}

async function startBalancer(t, instances, options = {}) {
  const balancer = createLoadBalancer({
    ports: instances.map((instance) => instance.port),
    checkIntervalMs: 60_000,
    ...options,
  });
  await balancer.start(0);
  t.after(() => balancer.stop());
  balancer.url = `http://127.0.0.1:${balancer.server.address().port}`;
  return balancer;
}

async function send(url, init) {
  const response = await fetch(url, init);
  return {
    status: response.status,
    servedBy: Number(response.headers.get("x-served-by")),
    retryAfter: response.headers.get("retry-after"),
    body: await response.text(),
  };
}

test("alternates between healthy instances from the first request", async (t) => {
  const instances = [await fakeInstance(t), await fakeInstance(t)];
  const { url } = await startBalancer(t, instances);

  const served = [];
  for (let i = 0; i < 4; i++) served.push((await send(url)).servedBy);

  const [a, b] = instances.map((instance) => instance.port);
  assert.deepEqual(served, [a, b, a, b]);
});

for (const method of ["GET", "HEAD"]) {
  test(`retries ${method} once and removes the dead instance`, async (t) => {
    const dead = await fakeInstance(t);
    const alive = await fakeInstance(t);
    const { url } = await startBalancer(t, [dead, alive]);
    dead.kill();

    for (let i = 0; i < 3; i++) {
      const response = await send(url, { method });
      assert.equal(response.status, 200);
      assert.equal(response.servedBy, alive.port);
    }
    assert.equal(alive.requests.length, 3);
  });
}

for (const method of ["POST", "PUT", "DELETE"]) {
  test(`never retries ${method}`, async (t) => {
    const dropConnection = (req) => req.socket.destroy();
    const first = await fakeInstance(t, dropConnection);
    const second = await fakeInstance(t, dropConnection);
    const { url } = await startBalancer(t, [first, second]);

    const response = await send(url, { method, body: "payload" });

    assert.equal(response.status, 502);
    assert.equal(first.requests.length + second.requests.length, 1);
  });
}

test("does not retry a GET that carries a body", async (t) => {
  const dropConnection = (req) => req.socket.destroy();
  const first = await fakeInstance(t, dropConnection);
  const second = await fakeInstance(t, dropConnection);
  const { url } = await startBalancer(t, [first, second]);

  const status = await new Promise((resolve, reject) => {
    const req = request(url, { headers: { "content-length": "7" } }, (res) => {
      res.resume();
      resolve(res.statusCode);
    });
    req.on("error", reject);
    req.end("payload");
  });

  assert.equal(status, 502);
  assert.equal(first.requests.length + second.requests.length, 1);
});

test("answers 503 with Retry-After when nothing is healthy", async (t) => {
  const instance = await fakeInstance(t);
  instance.healthy = false;
  const { url } = await startBalancer(t, [instance], { checkIntervalMs: 2_000 });

  const response = await send(url);

  assert.equal(response.status, 503);
  assert.equal(response.retryAfter, "2");
  assert.equal(instance.requests.length, 0);
});

test("brings an instance back when the health check passes again", async (t) => {
  const instance = await fakeInstance(t);
  instance.healthy = false;
  const balancer = await startBalancer(t, [instance]);

  instance.healthy = true;
  await balancer.checkInstances();

  assert.equal((await send(balancer.url)).status, 200);
});

test("ignores a health check that started before a failure", async (t) => {
  const flaky = await fakeInstance(t, (req) => req.socket.destroy());
  const alive = await fakeInstance(t);
  const balancer = await startBalancer(t, [flaky, alive]);
  flaky.healthDelayInMs = 200;

  const staleCheck = balancer.checkInstances();
  await sleep(50);
  assert.equal((await send(balancer.url, { method: "POST" })).status, 502);
  await staleCheck;

  for (let i = 0; i < 3; i++) {
    assert.equal((await send(balancer.url)).servedBy, alive.port);
  }
});

test("answers 504 on upstream timeout without retrying", async (t) => {
  const hang = () => {};
  const first = await fakeInstance(t, hang);
  const second = await fakeInstance(t, hang);
  const { url } = await startBalancer(t, [first, second], {
    upstreamTimeoutMs: 100,
  });

  assert.equal((await send(url)).status, 504);
  assert.equal(first.requests.length + second.requests.length, 1);

  assert.equal((await send(url)).status, 504);
  assert.equal((await send(url)).status, 504);
  assert.equal(first.requests.length, 2, "instance stays in rotation");
});

test("overwrites x-forwarded-for with the socket address", async (t) => {
  const instance = await fakeInstance(t);
  const { url } = await startBalancer(t, [instance]);

  await send(url, { headers: { "x-forwarded-for": "203.0.113.9" } });

  const forwardedFor = instance.requests[0].headers["x-forwarded-for"];
  assert.match(forwardedFor, /^(::ffff:)?127\.0\.0\.1$/);
});

test("keeps the instance when the client disconnects", async (t) => {
  let isFirst = true;
  const instance = await fakeInstance(t, (req, res) => {
    if (isFirst) isFirst = false;
    else res.end("ok");
  });
  const { url } = await startBalancer(t, [instance]);

  const client = get(url);
  client.on("error", () => {});
  await once(instance.server, "request");
  await sleep(20);
  client.destroy();
  await sleep(50);

  assert.equal((await send(url)).status, 200);
});

test("cuts the client response when the upstream dies mid-body", async (t) => {
  const instance = await fakeInstance(t, (req, res) => {
    res.write("partial");
    setTimeout(() => res.destroy(), 50);
  });
  const { url } = await startBalancer(t, [instance]);

  await assert.rejects(send(url));
});

test("stop() finishes in-flight requests and refuses new ones", async (t) => {
  const instance = await fakeInstance(t, (req, res) => {
    setTimeout(() => res.end("done"), 200);
  });
  const balancer = await startBalancer(t, [instance]);
  const agent = new Agent({ keepAlive: true });
  t.after(() => agent.destroy());

  const inFlight = new Promise((resolve, reject) => {
    get(balancer.url, { agent }, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => resolve(body));
    }).on("error", reject);
  });
  await once(instance.server, "request");
  const startedAt = Date.now();
  const stopped = balancer.stop();

  await assert.rejects(fetch(balancer.url));
  assert.equal(await inFlight, "done");
  await stopped;
  assert.ok(Date.now() - startedAt < 2_000, "idle keep-alive must not block");
});

test("stop() gives up on stuck requests after the limit", async (t) => {
  const instance = await fakeInstance(t, () => {});
  const balancer = await startBalancer(t, [instance], {
    shutdownTimeoutMs: 100,
  });

  const stuck = assert.rejects(fetch(balancer.url));
  await once(instance.server, "request");
  await balancer.stop();
  await stuck;
});

test("stop() during the first health check prevents listening", async (t) => {
  const instance = await fakeInstance(t);
  instance.healthDelayInMs = 100;
  const balancer = createLoadBalancer({ ports: [instance.port] });
  t.after(() => balancer.server.close());

  const started = balancer.start(0);
  await balancer.stop();
  await started;

  assert.equal(balancer.server.listening, false);
});

test("keeps the client connection usable after a failed upload", async (t) => {
  const dead = await fakeInstance(t, (req) => req.socket.destroy());
  const alive = await fakeInstance(t);
  const { url } = await startBalancer(t, [dead, alive]);
  const agent = new Agent({ keepAlive: true, maxSockets: 1 });
  t.after(() => agent.destroy());

  const exchange = (options, body) =>
    new Promise((resolve, reject) => {
      const signal = AbortSignal.timeout(3_000);
      const req = request(url, { agent, signal, ...options }, (res) => {
        res.resume();
        res.on("end", () => resolve(res.statusCode));
      });
      req.on("error", reject);
      req.end(body);
    });

  const upload = Buffer.alloc(20 * 1024 * 1024);
  assert.equal(await exchange({ method: "POST" }, upload), 502);
  assert.equal(await exchange({ method: "GET" }), 200);
});
