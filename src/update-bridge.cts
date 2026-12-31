type Updater = {
  installerPath: string | null;
  spawnLog: (file: string, args?: string[]) => Promise<boolean>;
  quitAndInstall(silent: boolean, run: boolean): unknown;
};
type WindowHost = {
  ipcMain: {
    handle: (
      channel: string,
      listener: (event: {
        senderFrame?: { url: string };
        sender: { mainFrame: unknown };
      }) => unknown,
    ) => void;
  };
  dialog: {
    showMessageBox: (options: {
      type: string;
      title: string;
      message: string;
      detail: string;
      buttons: string[];
      defaultId: number;
      cancelId: number;
      noLink: boolean;
      signal?: AbortSignal;
    }) => Promise<{ response: number }>;
  };
  shell: { openPath: (file: string) => Promise<string> };
};
const { join, resolve, dirname, basename } = require("node:path") as typeof import("node:path");
const { readFileSync, writeFileSync, existsSync, lstatSync, realpathSync } =
  require("node:fs") as typeof import("node:fs");
const { spawn } = require("node:child_process") as typeof import("node:child_process");
const { randomUUID } = require("node:crypto") as typeof import("node:crypto");
const { ipcMain, dialog, shell } = require("electron") as WindowHost;
const local = process.env.LOCALAPPDATA;
const root = join(local ?? ".", "T3Code-Melvyn");
const kit = join(root, "maintenance");
const entry = join(kit, "update.mts");
const runtime = join(kit, "node.exe");
const same = (a: string, b: string) => resolve(a).toLowerCase() === resolve(b).toLowerCase();
const supported =
  process.platform === "win32" &&
  process.arch === "x64" &&
  Boolean(local) &&
  same(process.execPath, join(local ?? ".", "Programs", "t3code", "T3 Code (Beta).exe"));
const valid = (version: unknown): version is string =>
  typeof version === "string" &&
  /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.test(version);
const phases = new Set([
  "review",
  "verify",
  "merge",
  "build",
  "test",
  "ready",
  "conflict",
  "failed",
  "installed",
]);
let offered: string | undefined;
let background: { version: string; file: string; job: Promise<boolean> } | undefined;
let preparing: Promise<boolean> | undefined;
let handoff: { file: string; id: string; alive: boolean } | undefined;
let official: string | undefined;
function trusted() {
  try {
    return [root, kit, entry, runtime].every(
      (path) => !lstatSync(path).isSymbolicLink() && same(realpathSync(path), path),
    );
  } catch {
    return false;
  }
}
function validFile(version: string, file: unknown): file is string {
  return (
    typeof file === "string" &&
    same(dirname(file), join(local ?? ".", "t3code-updater", "pending")) &&
    basename(file) === "T3-Code-" + version + "-x64.exe"
  );
}
function notice() {
  if (!supported || !valid(offered)) return null;
  try {
    const path = join(root, "etat", offered + ".json");
    if (lstatSync(path).size > 100000 || !same(realpathSync(path), path)) return null;
    const data = JSON.parse(readFileSync(path, "utf8"));
    if (data.version !== offered || !phases.has(data.phase)) return null;
    return {
      version: offered,
      phase: data.phase as string,
      highlights: Array.isArray(data.highlights)
        ? (data.highlights
            .filter((s: unknown) => typeof s === "string" && s.length <= 430)
            .slice(0, 5) as string[])
        : [],
      conflicts: Number.isSafeInteger(data.conflicts) ? data.conflicts : 0,
      preserved: Number.isSafeInteger(data.preserved) ? data.preserved : 0,
      reason: typeof data.reason === "string" ? data.reason.slice(0, 120) : "",
    };
  } catch {
    return null;
  }
}
ipcMain.handle("t3-personal-update-status", (event) => {
  const frame = event.senderFrame;
  if (!frame || frame !== event.sender.mainFrame || !frame.url.startsWith("t3code://app/"))
    return null;
  const data = notice();
  if (!data)
    return supported && valid(offered)
      ? { version: offered, phase: "review", highlights: [], conflicts: 0, preserved: 0 }
      : null;
  const { version, phase, highlights, conflicts, preserved } = data;
  return { version, phase, highlights, conflicts, preserved };
});
function worker(args: string[], arm?: { alive: boolean }): Promise<boolean> {
  if (!trusted()) return Promise.resolve(false);
  return new Promise<boolean>((done) => {
    const env = { ...process.env };
    for (const key of Object.keys(env))
      if (
        /^(?:NODE_OPTIONS|NODE_PATH|ELECTRON_RUN_AS_NODE|NODE_EXTRA_CA_CERTS|NODE_TLS_REJECT_UNAUTHORIZED|NODE_USE_ENV_PROXY|NODE_V8_COVERAGE)$/i.test(
          key,
        )
      )
        delete env[key];
    const child = spawn(runtime, ["--no-warnings", entry, ...args], {
      env,
      cwd: kit,
      windowsHide: true,
      detached: true,
      stdio: ["ignore", arm ? "pipe" : "ignore", "ignore"],
    });
    const timer =
      args[0] === "prepare" ? undefined : setTimeout(() => finish(false), arm ? 90000 : 180000);
    let settled = false;
    function finish(ok: boolean) {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      child.stdout?.destroy();
      done(ok);
    }
    child.on("error", () => {
      if (arm) arm.alive = false;
      finish(false);
    });
    child.on("exit", (code) => {
      if (arm) arm.alive = false;
      finish(!arm && code === 0);
    });
    child.unref();
    if (arm) {
      let response = "";
      child.stdout?.on("data", (part: Buffer) => {
        response += part.toString("utf8");
        if (response.includes("\n") || response.length > 12) {
          arm.alive = response.trim() === "READY";
          finish(arm.alive);
        }
      });
      child.stdout?.on("error", () => finish(false));
    }
  }).catch(() => false);
}
function review(version: unknown) {
  if (!supported || !valid(version)) return;
  offered = version;
  if (!notice()) void worker(["review", version]);
}
function downloaded(version: unknown, file: unknown) {
  if (!supported || !valid(version) || !validFile(version, file)) return;
  offered = version;
  if (background?.version === version && background.file === file) return;
  background = { version, file, job: worker(["prepare", version, file]) };
}
function question(
  version: string,
  message: string,
  detail: string,
  buttons: string[],
  signal?: AbortSignal,
) {
  return dialog
    .showMessageBox({
      type: signal ? "info" : "warning",
      title: "T3 Code · " + version,
      message,
      detail,
      buttons,
      defaultId: 0,
      cancelId: 0,
      noLink: true,
      signal,
    })
    .then((result) => result.response)
    .catch(() => 0);
}
async function withProgress(job: Promise<boolean>, version: string) {
  const progress = new AbortController();
  const work = job.then((ok) => (ok ? "complete" : "failed"));
  let show: ReturnType<typeof setTimeout>;
  const cancel = new Promise<string>((done) => {
    show = setTimeout(() => {
      void question(
        version,
        "Préparation de ton interface",
        "T3 reste ouvert pendant les vérifications. Le redémarrage suivra si elles réussissent. Tu peux aussi continuer à travailler et installer la mise à jour plus tard.",
        ["Installer plus tard"],
        progress.signal,
      ).then(() => done("cancel"));
    }, 1600);
  });
  const result = await Promise.race([work, cancel]);
  clearTimeout(show!);
  progress.abort();
  return result;
}
async function permit(version: string, file: string) {
  offered = version;
  official = undefined;
  handoff = undefined;
  if (!valid(version) || !validFile(version, file) || !trusted()) {
    const consent = await question(
      valid(version) ? version : "Mise à jour",
      "La personnalisation automatique est indisponible",
      "Le kit prend en charge les mises à jour stables de T3 Code pour Windows x64. La version officielle conserve tes conversations, mais remplace l’interface personnalisée.",
      ["Conserver cette version", "Installer la version officielle"],
    );
    if (consent === 1) {
      if (valid(version) && trusted() && !(await worker(["official-choice", version])))
        return false;
      official = file;
    }
    return consent === 1;
  }
  for (;;) {
    downloaded(version, file);
    const session = { id: randomUUID(), file, alive: false };
    let pending = true;
    const job = background!.job.then((ok) => {
      if (!pending || !ok || offered !== version || notice()?.phase !== "ready") return false;
      return worker(["arm", version, file, String(process.pid), session.id], session);
    });
    const answer = await withProgress(job, version);
    pending = false;
    if (answer === "cancel" || offered !== version) return false;
    if (answer === "complete" && session.alive) {
      handoff = session;
      return true;
    }
    const data = notice();
    const conflict = data?.phase === "conflict";
    const canInstall =
      conflict ||
      ["build", "test", "merge", "ready"].includes(data?.phase ?? "") ||
      ["compatibility", "tools", "dependencies", "lint", "compile", "tests"].includes(
        data?.reason ?? "",
      );
    const message = conflict
      ? "Certains changements de T3 se chevauchent avec les tiens"
      : "La personnalisation n’est pas prête";
    const detail = conflict
      ? "Ton installation reste intacte. Le bilan signale les fichiers à adapter. Tu peux garder cette version ou installer la mise à jour officielle sans les personnalisations."
      : "Ton installation reste intacte. Vérifie la connexion et l’espace disponible, puis réessaie. Le bilan indique à quelle étape la préparation s’est arrêtée.";
    const buttons = ["Conserver cette version", "Réessayer", "Voir le bilan"];
    if (canInstall) buttons.push("Installer la version officielle");
    const action = await question(version, message, detail, buttons);
    if (action === 1) {
      background = undefined;
      continue;
    }
    if (action === 2) {
      const path = join(root, "etat", version + ".html");
      if (existsSync(path) && same(realpathSync(path), path)) await shell.openPath(path);
    }
    if (canInstall && action === 3) {
      if (!(await worker(["official-choice", version]))) return false;
      official = file;
      return true;
    }
    return false;
  }
}
function allow(version: string, file: string | null) {
  if (!supported || !file) return Promise.resolve(true);
  if (preparing) return Promise.resolve(false);
  preparing = permit(version, file)
    .catch(() => false)
    .finally(() => {
      preparing = undefined;
    });
  return preparing;
}
function install(updater: Updater, silent: boolean, run: boolean) {
  if (!supported || (official && official === updater.installerPath)) {
    official = undefined;
    return updater.quitAndInstall(silent, run);
  }
  if (!silent || !run)
    throw Error("La procédure Windows a changé. Vérifie la mise à jour avant de continuer.");
  const session = handoff;
  handoff = undefined;
  if (!session?.alive || session.file !== updater.installerPath || !trusted())
    throw Error("La préparation a changé. Relance la mise à jour.");
  const trigger = join(root, "reprises", session.id + ".go");
  const spawnLog = updater.spawnLog;
  if (typeof spawnLog !== "function") throw Error("La procédure de mise à jour de T3 a changé.");
  let sent = false;
  updater.spawnLog = (file, args = []) => {
    if (
      sent ||
      !same(file, session.file) ||
      args.length !== 2 ||
      args[0] !== "--updated" ||
      args[1] !== "/S"
    )
      throw Error("Installation Windows inattendue.");
    writeFileSync(trigger, "install\n", { flag: "wx", flush: true });
    sent = true;
    return Promise.resolve(true);
  };
  try {
    const result = updater.quitAndInstall(true, false);
    if (!sent) throw Error("Le programme de mise à jour est indisponible.");
    return result;
  } finally {
    updater.spawnLog = spawnLog;
  }
}
module.exports = { review, downloaded, allow, install };
type ProbeWindow = {
  show: () => void;
  showInactive: () => void;
  setOpacity: (value: number) => void;
  setSkipTaskbar: (value: boolean) => void;
  webContents: {
    isDestroyed: () => boolean;
    getURL: () => string;
    executeJavaScript: (script: string) => Promise<boolean>;
  };
};
function checkEmptyProfile(id: string) {
  const home = join(dirname(process.execPath), "..", "profil-vide");
  if (
    supported ||
    !local ||
    !/^([a-f0-9]{8}-)([a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id) ||
    basename(dirname(process.execPath)) !== "windows" ||
    !same(process.env.USERPROFILE ?? ".", home) ||
    !same(local, join(home, "AppData", "Local")) ||
    !same(process.env.APPDATA ?? ".", join(home, "AppData", "Roaming")) ||
    !same(process.env.T3CODE_HOME ?? ".", join(home, ".t3")) ||
    process.env.T3CODE_DISABLE_AUTO_UPDATE !== "true"
  )
    return;
  const { app } = require("electron") as {
    app: {
      on: (name: string, handler: (_event: unknown, win: ProbeWindow) => void) => void;
      quit: () => void;
      exit: (code: number) => void;
    };
  };
  const deadline = setTimeout(() => app.exit(12), 84000);
  const probe =
    "(async()=>{if(location.protocol!=='t3code:'||location.hostname!=='app'||document.querySelectorAll('button').length<3||localStorage.getItem('t3.sidebar.view')!=='\"status\"')return false; const tree=await window.subchatTree?.read();return Array.isArray(tree?.edges)&&typeof window.t3PersonalUpdates?.read==='function'&&(await window.t3PersonalUpdates.read())===null;})()";
  let finished = false;
  app.on("browser-window-created", (_event, win) => {
    win.setOpacity(0);
    win.setSkipTaskbar(true);
    win.show = () => {};
    win.showInactive = () => {};
    const poll = async () => {
      if (finished || win.webContents.isDestroyed()) return;
      try {
        if (
          win.webContents.getURL().startsWith("t3code://app/") &&
          (await win.webContents.executeJavaScript(probe)) &&
          !finished
        ) {
          writeFileSync(join(home, "controle-" + id + ".json"), id, { flag: "wx", flush: true });
          finished = true;
          clearTimeout(deadline);
          setTimeout(() => app.exit(0), 10000).unref();
          app.quit();
          return;
        }
      } catch {}
      setTimeout(() => void poll(), 450);
    };
    void poll();
  });
}
if (process.env.T3_LOCAL_PROBE) checkEmptyProfile(process.env.T3_LOCAL_PROBE);
