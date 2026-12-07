import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { createServer, Socket } from "node:net";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import { BASE_URL, HOST, PORT } from "./server";

const STARTUP_TIMEOUT_MS = 60_000;
const SHUTDOWN_TIMEOUT_MS = 5_000;
const POLL_INTERVAL_MS = 200;

let serverLog = "";

function record(chunk: Buffer) {
  serverLog = `${serverLog}${chunk.toString()}`.slice(-8_000);
}

async function assertPortIsFree() {
  await new Promise<void>((resolve, reject) => {
    const probe = createServer();

    probe.once("error", (error: NodeJS.ErrnoException) => {
      reject(
        error.code === "EADDRINUSE"
          ? new Error(
              `Port ${PORT} is already in use. Set TEST_PORT to a free port.`,
            )
          : error,
      );
    });

    probe.listen(PORT, HOST, () => probe.close(() => resolve()));
  });
}

function canConnect() {
  return new Promise<boolean>((resolve) => {
    const socket = new Socket();
    const finish = (connected: boolean) => {
      socket.destroy();
      resolve(connected);
    };

    socket.setTimeout(1_000);
    socket.once("connect", () => finish(true));
    socket.once("error", () => finish(false));
    socket.once("timeout", () => finish(false));
    socket.connect(PORT, HOST);
  });
}

function startServer() {
  const nextBin = path.join(
    process.cwd(),
    "node_modules",
    "next",
    "dist",
    "bin",
    "next",
  );

  const server = spawn(
    process.execPath,
    [nextBin, "start", "--hostname", HOST, "--port", String(PORT)],
    {
      cwd: process.cwd(),
      env: { ...process.env, NODE_ENV: "production" },
      stdio: ["ignore", "pipe", "pipe"],
      // Own process group, so the whole tree can be stopped at the end.
      detached: true,
    },
  );

  server.stdout?.on("data", record);
  server.stderr?.on("data", record);

  return server;
}

async function waitUntilListening(server: ChildProcess) {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (server.exitCode !== null || server.signalCode !== null) {
      throw new Error(
        `"next start" exited before becoming ready.\n${serverLog}`,
      );
    }

    if (await canConnect()) {
      return;
    }

    await sleep(POLL_INTERVAL_MS);
  }

  throw new Error(`Timed out waiting for ${BASE_URL}.\n${serverLog}`);
}

async function stopServer(server: ChildProcess) {
  const signalGroup = (signal: NodeJS.Signals) => {
    try {
      if (server.pid !== undefined) {
        process.kill(-server.pid, signal);
      }
    } catch {
      // The group is already gone.
    }
  };

  if (server.exitCode !== null || server.signalCode !== null) {
    return;
  }

  signalGroup("SIGTERM");

  const exited = await Promise.race([
    once(server, "exit").then(() => true),
    sleep(SHUTDOWN_TIMEOUT_MS).then(() => false),
  ]);

  if (!exited) {
    signalGroup("SIGKILL");
    await once(server, "exit");
  }
}

export default async function setup() {
  await assertPortIsFree();

  const server = startServer();

  try {
    await waitUntilListening(server);
  } catch (error) {
    await stopServer(server);
    throw error;
  }

  return async () => {
    await stopServer(server);
  };
}
