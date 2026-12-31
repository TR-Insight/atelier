import { spawn } from "node:child_process";
import { existsSync, readFileSync, mkdirSync, realpathSync, readdirSync, lstatSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { isDeepStrictEqual } from "node:util";
import {
  asars,
  checkPath,
  ensureClosed,
  executable,
  fileHash,
  inspect,
  report,
  verify,
  verifyShell,
  type Mode,
} from "./switch.mts";
import { isNewer, releasePattern } from "./overlay.mts";
import {
  atomicJson,
  powershell,
  post,
  validateInstaller,
  verifyPublisher,
  versionInfo,
} from "./win-release.mts";
import {
  alive,
  applyEdition,
  cachedFile,
  getStore,
  installationComplete,
  localKit,
  recordChoice,
  respectOfficial,
  recycleOperation,
  recoverSwitch,
  locked,
  noticeFor,
  preferred,
  recordExists,
  recordOf,
  recoverPair,
  uuid,
  versionLayout,
  type Store,
  type RecordData,
} from "./update-store.mts";
import { localVersion, prepareUpdate, review } from "./prepare-update.mts";

function show(store: Store, version: string) {
  verify(releasePattern.test(version), "version attendue");
  const file = join(store.root, "etat", version + ".html");
  checkPath(store.root, file);
  verify(existsSync(file), "bilan non disponible");
  powershell("Start-Process -FilePath $env:T3_BILAN", { T3_BILAN: file });
}
export function latestReport(store: Store, current: string) {
  const dir = join(store.root, "etat");
  checkPath(store.root, dir);
  if (!existsSync(dir)) return current;
  const entries = readdirSync(dir).filter(
    (name) => name.endsWith(".html") && releasePattern.test(name.slice(0, -5)),
  );
  return (
    entries
      .map((name) => {
        const file = join(dir, name);
        checkPath(store.root, file);
        return { version: name.slice(0, -5), time: lstatSync(file).mtimeMs };
      })
      .sort((a, b) => b.time - a.time)[0]?.version ?? current
  );
}
function isRunning(store: Store) {
  const count = powershell(
    "$p=Get-Process -ErrorAction Stop | Where-Object { $_.ProcessName -eq 'T3 Code (Beta)' -and $_.Path -eq $env:T3_PROGRAM }; @($p).Count",
    { T3_PROGRAM: join(store.layout.program, executable) },
  );
  verify(/^\d+$/.test(count), "processus Windows indetermines");
  return Number(count) > 0;
}
async function start(store: Store, updated = false) {
  const bin = join(store.layout.program, executable);
  checkPath(store.layout.home, bin);
  if (updated && isRunning(store)) return;
  const env = { ...process.env };
  for (const key of Object.keys(env))
    if (
      /^(?:NODE_OPTIONS|NODE_PATH|ELECTRON_RUN_AS_NODE|T3_LOCAL_PROBE|T3CODE_DESKTOP_AUTO_UPDATE_TEST|ELECTRON_NO_ATTACH_CONSOLE)$/i.test(
        key,
      )
    )
      delete env[key];
  await new Promise<void>((done, fail) => {
    const child = spawn(bin, updated ? ["--updated"] : [], {
      env,
      cwd: dirname(bin),
      windowsHide: false,
      detached: true,
      stdio: "ignore",
    });
    child.once("error", fail);
    child.once("spawn", () => {
      child.unref();
      done();
    });
  });
}
function mark(store: Store, version: string, active: boolean, id?: string) {
  const path = join(store.root, "reprise.json");
  checkPath(store.root, path);
  atomicJson(path, { version, active, id });
}
function resumePending(store: Store) {
  const path = join(store.root, "reprise.json");
  checkPath(store.root, path);
  if (!existsSync(path)) return;
  const value = JSON.parse(readFileSync(path, "utf8"));
  if (value.active !== true) return;
  verify(
    typeof value.version === "string" && releasePattern.test(value.version),
    "reprise invalide",
  );
  const record = recordOf(store, value.version);
  verifyPublisher(join(store.layout.program, executable));
  if (value.id === undefined) recoverPair(store, record);
  else {
    verify(typeof value.id === "string" && uuid.test(value.id), "bascule inconnue");
    recoverSwitch(store, record, value.id);
  }
  mark(store, value.version, false);
}
export async function resumeIfNeeded(store: Store) {
  const path = join(store.root, "reprise.json");
  checkPath(store.root, path);
  if (!existsSync(path) || JSON.parse(readFileSync(path, "utf8")).active !== true) return;
  await locked(store, "activation", async () => resumePending(store), 30000);
}
function confirmVersion(store: Store, record: RecordData) {
  const layout = versionLayout(store, record.release.version);
  verifyShell(layout, record.signature);
  verifyPublisher(join(layout.program, executable));
  const pkg = versionInfo(layout.program);
  verify(
    pkg.version === record.release.version && record.commit.startsWith(pkg.short),
    "version active inattendue",
  );
  return layout;
}
export function activate(
  store: Store,
  record: RecordData,
  mode: Mode,
  onlyResources: boolean,
  attempt = false,
) {
  const version = record.release.version;
  const layout = versionLayout(store, version);
  ensureClosed(layout);
  resumePending(store);
  confirmVersion(store, record);
  let operation: string | undefined;
  try {
    applyEdition(store, record, mode, onlyResources, attempt, (id) => {
      operation = id;
      mark(store, version, true, id);
    });
    if (operation) {
      mark(store, version, false);
      try {
        recycleOperation(store, layout, operation);
      } catch {}
    }
  } catch (error) {
    if (operation) resumePending(store);
    throw error;
  }
}
function failStatus(store: Store, record: RecordData, reason = "activation") {
  post(store.root, {
    phase: "failed",
    version: record.release.version,
    highlights: record.release.highlights,
    reason,
    conflicts: 0,
    preserved: record.files,
  });
}
export function checkRestart(store: Store, previous: string, current: string, version: string) {
  verify(current === previous && isNewer(version, current), "version modifiee");
  verify(
    preferred(store) === "custom" &&
      !respectOfficial(store, current) &&
      !respectOfficial(store, version),
    "choix personnel modifie",
  );
}
export async function awaitHandoff(trigger: string, pid: number, live = alive, timeout = 150000) {
  const start = Date.now();
  while (!existsSync(trigger)) {
    if (!live(pid) || Date.now() - start >= timeout) return false;
    await wait(180);
  }
  if (readFileSync(trigger, "utf8") !== "install\n") return false;
  while (live(pid)) {
    if (Date.now() - start >= timeout) return false;
    await wait(250);
  }
  return true;
}
async function runInstaller(file: string, onDelayed: () => void) {
  await new Promise<void>((done, fail) => {
    const child = spawn(file, ["--updated", "/S"], {
      cwd: dirname(file),
      windowsHide: true,
      stdio: "ignore",
      shell: false,
    });
    const timer = setTimeout(() => {
      try {
        onDelayed();
      } catch {}
    }, 360000);
    child.once("error", (error) => {
      clearTimeout(timer);
      fail(error);
    });
    child.once("exit", (code) => {
      clearTimeout(timer);
      if (code === 0) done();
      else fail(Error("T3/echec de installation Windows"));
    });
  });
}
export async function finishInstall(
  store: Store,
  record: RecordData,
  install: () => Promise<void>,
) {
  const version = record.release.version;
  const layout = versionLayout(store, version);
  await locked(
    store,
    "activation",
    async () => {
      ensureClosed(layout);
      resumePending(store);
      verify(isDeepStrictEqual(recordOf(store, version), record), "edition preparee modifiee");
      await install();
      const start = Date.now();
      for (;;) {
        try {
          const bin = join(layout.program, executable);
          checkPath(layout.home, bin);
          if (
            existsSync(bin) &&
            fileHash(bin) === record.signature.exe &&
            asars.every((f, i) => {
              const path = join(layout.program, "resources", f);
              checkPath(layout.home, path);
              return existsSync(path) && fileHash(path) === record.signature.original[i];
            })
          )
            break;
        } catch {}
        verify(Date.now() - start < 60000, "attente des fichiers Windows");
        await wait(1250);
      }
      ensureClosed(layout);
      activate(store, record, "custom", true);
    },
    30000,
  );
}
async function arm(store: Store, version: string, pending: string, parent: string, id: string) {
  const pid = Number(parent);
  verify(
    uuid.test(id) && Number.isSafeInteger(pid) && pid > 0 && pid === process.ppid && alive(pid),
    "origine du redemarrage",
  );
  const previous = localVersion(store);
  checkRestart(store, previous, previous, version);
  const owner = powershell(
    "$p=Get-Process -Id ([int]$env:T3_PARENT); if ($p.Path -eq $env:T3_PROGRAM) { 'ok' }",
    { T3_PARENT: String(pid), T3_PROGRAM: join(store.layout.program, executable) },
  );
  verify(owner === "ok", "processus de mise a jour inconnu");
  localKit(store, true);
  const record = recordOf(store, version);
  verify(noticeFor(store, version)?.phase === "ready", "preparation non terminee");
  const file = cachedFile(store, version, pending);
  await validateInstaller(file, record.release);
  const path = join(store.root, "reprises", id + ".go");
  checkPath(store.root, path);
  mkdirSync(dirname(path), { recursive: true });
  verify(!existsSync(path), "redemarrage duplique");
  process.stdout.write("READY\n");
  if (!(await awaitHandoff(path, pid))) {
    if (existsSync(path) && readFileSync(path, "utf8") === "install\n")
      failStatus(store, record, "close");
    return;
  }
  let installed = false;
  try {
    for (let i = 0; i < 50 && isRunning(store); i++) await wait(300);
    if (isRunning(store)) throw Error("T3/application deja ouverte");
    await finishInstall(store, record, async () => {
      const prior = recordOf(store, previous);
      const source = confirmVersion(store, prior);
      verify(inspect(source, prior.signature) === "custom", "version modifiee");
      await validateInstaller(cachedFile(store, version, file), record.release);
      checkRestart(store, previous, localVersion(store), version);
      verify(noticeFor(store, version)?.phase === "ready", "preparation modifiee");
      ensureClosed(store.layout);
      await runInstaller(file, () => failStatus(store, record, "setup-wait"));
    });
    installed = true;
  } catch {
    failStatus(store, record);
  }
  if (!isRunning(store)) {
    try {
      const current = localVersion(store);
      const known = recordOf(store, current, false);
      confirmVersion(store, known);
      inspect(versionLayout(store, current), known.signature);
      await start(store, installed);
    } catch {
      if (installed) failStatus(store, record, "relaunch");
      installed = false;
    }
  }
  if (!installed) show(store, version);
}
async function manual(store: Store, version: string, mode: Mode, automatic = false) {
  const layout = versionLayout(store, version);
  ensureClosed(layout);
  if (!recordExists(store, version)) {
    if (mode === "original") {
      verify(respectOfficial(store, version), "version officielle sans kit");
      verifyPublisher(join(layout.program, executable));
      console.log(
        "T3 Code",
        version,
        "· Choix officiel conservé. Aucune édition personnalisée préparée.",
      );
      return;
    }
    console.log("Préparation de T3 Code", version, "· Laisse cette fenêtre ouverte.");
    const ok = await prepareUpdate(store, version);
    if (!ok) {
      show(store, version);
      throw Error("T3/preparation non terminee");
    }
  }
  const record = recordOf(store, version);
  await locked(
    store,
    "activation",
    async () => {
      verify(localVersion(store) === version, "version modifiee");
      activate(store, record, mode, automatic || mode === preferred(store));
    },
    30000,
  );
  console.log(
    mode === "custom" ? "Interface personnalisée active." : "Interface officielle active.",
  );
}
export function wantsCustom(store: Store, version: string) {
  return preferred(store) === "custom" && !respectOfficial(store, version);
}
async function launch(store: Store) {
  if (isRunning(store)) {
    await start(store);
    return;
  }
  const version = localVersion(store);
  const bin = join(store.layout.program, executable);
  verifyPublisher(bin);
  if (wantsCustom(store, version)) {
    const known = recordExists(store, version) ? recordOf(store, version, false) : null;
    let active = false;
    if (known)
      try {
        active = inspect(versionLayout(store, version), known.signature) === "custom";
      } catch {}
    if (!active) await manual(store, version, "custom", true);
  }
  if (!isRunning(store)) await start(store);
}
export async function command(store: Store, args: string[]) {
  const [mode, version, file, pid, id] = args;
  if (mode === "official-choice") {
    await locked(store, "activation", async () => recordChoice(store, version, "original"), 30000);
    return;
  }
  if (mode === "review") {
    await review(store, version);
    return;
  }
  if (mode === "prepare") {
    if (!(await prepareUpdate(store, version, file))) process.exitCode = 2;
    return;
  }
  if (mode === "arm") {
    await arm(store, version, file, pid, id);
    return;
  }
  if (["launch", "custom", "original", "check"].includes(mode)) {
    await resumeIfNeeded(store);
    verify(
      installationComplete(store),
      "installation incomplete - relancez Installer.cmd avec T3 ferme",
    );
  }
  if (mode === "launch") {
    await launch(store);
    return;
  }
  const current = localVersion(store);
  if (mode === "report") {
    show(store, latestReport(store, current));
    return;
  }
  if (mode === "custom" || mode === "original") {
    await manual(store, current, mode);
    return;
  }
  verify(mode === "check", "mode inconnu");
  if (!recordExists(store, current)) {
    const keepOfficial = !wantsCustom(store, current);
    console.log(
      "T3 Code",
      current,
      keepOfficial
        ? "· Choix officiel conservé. Aucune édition personnalisée préparée."
        : "· Nouvelle version à préparer.",
    );
    return;
  }
  const record = recordOf(store, current);
  const active = inspect(versionLayout(store, current), record.signature);
  console.log("T3 Code", current, active, "·", record.files, "fichiers vérifiés");
}
if (import.meta.main)
  try {
    const store = getStore();
    verify(
      realpathSync(import.meta.dirname) === realpathSync(store.kit) &&
        resolve(process.execPath).toLowerCase() === join(store.kit, "node.exe").toLowerCase(),
      "outil hors du kit Windows",
    );
    localKit(store);
    await command(store, process.argv.slice(2));
  } catch (error) {
    report(error);
  }
