import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import {
  createLoadBalancer,
  isHealthy,
  onShutdownSignal,
  PORTS,
} from "./load-balancer.mjs";

const STARTUP_TIMEOUT_IN_MS = 30_000;
const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");
const root = fileURLToPath(new URL("..", import.meta.url));

// Porta já ocupada faria o balancer encaminhar para um processo alheio.
for (const port of PORTS) {
  const probe = createServer().listen(port, "127.0.0.1");
  await once(probe, "listening");
  probe.close();
}

const balancer = createLoadBalancer();
const running = new Set();
let isShuttingDown = false;

async function shutdown(exitCode = 0) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  process.exitCode = exitCode;
  // Drena o balancer antes: no Windows, kill() encerra o filho na hora.
  await balancer.stop();
  for (const child of running) child.kill();
}

onShutdownSignal(() => shutdown());

for (const port of PORTS) {
  const child = spawn(
    process.execPath,
    [nextBin, "start", "-H", "127.0.0.1", "-p", String(port)],
    { cwd: root, stdio: "inherit" },
  );
  running.add(child);
  child.on("exit", (code, signal) => {
    running.delete(child);
    if (isShuttingDown) return;
    console.error(`Instance ${port} exited (${signal ?? code})`);
    if (running.size === 0) shutdown(1);
  });
}

const deadline = Date.now() + STARTUP_TIMEOUT_IN_MS;
while (!isShuttingDown && Date.now() < deadline) {
  const results = await Promise.all(PORTS.map((port) => isHealthy(port)));
  if (results.every(Boolean)) break;
  await sleep(250);
}

if (!isShuttingDown) {
  try {
    await balancer.start();
    console.log("Load balancer on http://localhost:3000");
  } catch (error) {
    console.error("Load balancer failed to start", error);
    await shutdown(1);
  }
}
