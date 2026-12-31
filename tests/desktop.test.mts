import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { EventEmitter } from "node:events";
import { stripTypeScriptTypes } from "node:module";
import { runInNewContext } from "node:vm";
import * as paths from "node:path";
import { assetName } from "../src/win-release.mts";
import { executable } from "../src/switch.mts";
import { home, runtime } from "./sandbox.mts";

type Updater = {
  installerPath: string;
  spawnLog: (file: string, args?: string[]) => Promise<boolean>;
  quitAndInstall: (silent: boolean, force: boolean) => void;
};
type Endpoint = {
  review: (version: string) => void;
  downloaded: (version: string, file: string) => void;
  allow: (version: string, file: string) => Promise<boolean>;
  install: (host: Updater, silent: boolean, force: boolean) => void;
};
const version = "0.1.18";
const local = join(home, "Local");
const root = join(local, "T3Code-Melvyn");
const installer = join(local, "t3code-updater", "pending", assetName(version));
const status = join(root, "etat", version + ".json");
const source = stripTypeScriptTypes(
  readFileSync(join(runtime, "src", "update-bridge.cts"), "utf8"),
);
function bridge(phase: "ready" | "conflict", answer = 0, slow = false) {
  let resume = () => {};
  let phaseNow: string = slow ? "build" : phase;
  const workers: string[] = [];
  const triggers: string[] = [];
  const quits: boolean[][] = [];
  const module = { exports: {} as Endpoint };
  let read: (event: unknown) => { phase: string; files?: string[] } | null = () => null;
  const mocks: Record<string, unknown> = {
    "node:path": paths,
    "node:crypto": { randomUUID: () => "handoff" },
    "node:fs": {
      lstatSync: () => ({ size: 512, isSymbolicLink: () => false }),
      realpathSync: (path: string) => path,
      existsSync: (path: string) => path === status,
      readFileSync: (path: string) => {
        assert.equal(path, status);
        return JSON.stringify({
          phase: phaseNow,
          version,
          highlights: ["Change"],
          files: ["local.ts"],
          preserved: 12,
          conflicts: phase === "ready" ? 0 : 1,
        });
      },
      writeFileSync: (path: string, value: string) => {
        assert.equal(path, join(root, "reprises", "handoff.go"));
        assert.equal(value, "install\n");
        triggers.push(path);
      },
    },
    "node:child_process": {
      spawn: (_file: string, args: string[]) => {
        const child = Object.assign(new EventEmitter(), {
          unref: () => {},
          stdout: Object.assign(new EventEmitter(), { destroy: () => {} }),
        });
        const action = args[2];
        workers.push(action);
        queueMicrotask(() => {
          if (action === "prepare" && slow)
            resume = () => {
              phaseNow = phase;
              child.emit("exit", 0);
            };
          else if (action === "arm") child.stdout.emit("data", Buffer.from("READY\n"));
          else child.emit("exit", action === "prepare" && phase === "conflict" ? 2 : 0);
        });
        return child;
      },
    },
    electron: {
      ipcMain: {
        handle: (_channel: string, listener: typeof read) => {
          read = listener;
        },
      },
      dialog: { showMessageBox: async () => ({ response: answer }) },
      shell: { openPath: async () => "" },
    },
  };
  runInNewContext(source, {
    module,
    require: (id: string) => {
      assert.ok(Object.hasOwn(mocks, id));
      return mocks[id];
    },
    process: {
      platform: "win32",
      arch: "x64",
      pid: 123,
      env: { LOCALAPPDATA: local },
      execPath: join(local, "Programs", "t3code", executable),
    },
    setTimeout: (callback: () => void, duration: number) =>
      slow && duration >= 1600 && duration !== 90000
        ? setTimeout(callback, 0)
        : setTimeout(callback, duration),
    clearTimeout,
    AbortController,
  });
  const host: Updater = {
    installerPath: installer,
    spawnLog: async () => {
      throw Error("unexpected direct launch");
    },
    quitAndInstall(silent, force) {
      quits.push([silent, force]);
      if (!force) void this.spawnLog(installer, ["--updated", "/S"]);
    },
  };
  const statusFor = (url: string, main: boolean) => {
    const frame = { url };
    return read({ senderFrame: frame, sender: { mainFrame: main ? frame : { url } } });
  };
  return {
    endpoint: module.exports,
    host,
    triggers,
    quits,
    workers,
    statusFor,
    finish: () => resume(),
  };
}
test("a verified update defers Windows setup until the desktop requests a restart", async () => {
  const { endpoint, host, workers, triggers, quits } = bridge("ready");
  endpoint.downloaded(version, installer);
  endpoint.downloaded(version, installer);
  assert.deepEqual(workers, ["prepare"]);
  assert.ok(await endpoint.allow(version, installer));
  assert.deepEqual(workers, ["prepare", "arm"]);
  assert.deepEqual(triggers, []);
  const original = host.spawnLog;
  endpoint.install(host, true, true);
  assert.equal(host.spawnLog, original);
  assert.equal(triggers.length, 1);
  assert.deepEqual(quits, [[true, false]]);
  assert.throws(() => endpoint.install(host, true, true));
});
test("the release card is readable only by the local main frame and hides filenames", () => {
  const { endpoint, statusFor } = bridge("conflict");
  endpoint.review(version);
  const data = statusFor("t3code://app/", true);
  assert.equal(data?.phase, "conflict");
  assert.equal(data?.files, undefined);
  assert.equal(statusFor("t3code://app/", false), null);
  assert.equal(statusFor("https://example.org", true), null);
});
test("a conflict keeps the installed app intact unless official installation was explicitly chosen", async () => {
  const stay = bridge("conflict");
  assert.equal(await stay.endpoint.allow(version, installer), false);
  assert.deepEqual(stay.workers, ["prepare"]);
  assert.deepEqual(stay.triggers, []);
  assert.deepEqual(stay.quits, []);
  const proceed = bridge("conflict", 3);
  assert.equal(await proceed.endpoint.allow(version, installer), true);
  assert.deepEqual(proceed.workers, ["prepare", "official-choice"]);
  proceed.endpoint.install(proceed.host, true, true);
  assert.deepEqual(proceed.quits, [[true, true]]);
  assert.deepEqual(proceed.triggers, []);
});
test("a changed updater contract or unexpected download never bypasses preparation", async () => {
  const { endpoint, host, workers, triggers } = bridge("ready");
  assert.equal(await endpoint.allow(version, join(home, "other.exe")), false);
  assert.deepEqual(workers, []);
  assert.ok(await endpoint.allow(version, installer));
  assert.throws(() => endpoint.install(host, false, true));
  host.installerPath = join(home, "other.exe");
  assert.throws(() => endpoint.install(host, true, true));
  assert.deepEqual(triggers, []);
});

test("uses a late preparation result after the user chose to keep working", async () => {
  const { endpoint, workers, triggers, finish } = bridge("ready", 0, true);
  endpoint.downloaded(version, installer);
  assert.equal(await endpoint.allow(version, installer), false);
  assert.deepEqual(workers, ["prepare"]);
  finish();
  assert.equal(await endpoint.allow(version, installer), true);
  assert.deepEqual(workers, ["prepare", "arm"]);
  assert.deepEqual(triggers, []);
});
