import {
  createReadStream,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
} from "node:fs";
import { basename, join, relative, sep } from "node:path";
import { Readable } from "node:stream";
import {
  createPackageFromStreams,
  extractFile,
  listPackage,
  statFile,
  uncacheAll,
  type AsarStreamType,
} from "@electron/asar";
import assert from "node:assert/strict";

import { stripTypeScriptTypes } from "node:module";
import { Script } from "node:vm";
import { checkPath, verify } from "./switch.mts";
import { objectId, releasePattern } from "./overlay.mts";

function replaceOnce(text: string, before: string, after: string) {
  assert.equal(text.split(before).length, 2, "Desktop anchor mismatch");
  return text.replace(before, () => after);
}
function integrateCaption(bundle:string){
  const anchors=Array.from(bundle.matchAll(/\.\.\.getWindowTitleBarOptions\(shouldUseDarkColors,\s*environment\.platform\),\s*webPreferences:\s*\{\s*preload:\s*environment\.preloadPath,\s*scrollBounce:\s*true,/gu));
  verify(anchors.length===1,"fenêtre Windows inconnue");
  const anchor=anchors[0]![0];
  const custom='environment.platform === "win32" && !process.argv.includes("--atelier-native-controls")';
  const next=anchor.replace("webPreferences:", " ...("+custom+"? {titleBarOverlay:false}:{}),webPreferences:").replace("scrollBounce:", " ...("+custom+'? {additionalArguments:["--t3-atelier-frame"]}:{additionalArguments:["--t3-atelier-owner"]}),scrollBounce:');
  const registration=Array.from(bundle.matchAll(/yield\* rendererHistory\.register\(window\.webContents,\s*\{\s*surface:\s*"main"\s*\}\)/gu));
  verify(registration.length===1,"enregistrement de fenêtre inconnu");
  const owner=registration[0]![0];
  return replaceOnce(replaceOnce(bundle, anchor, next),owner, 'require("./atelier-main.cjs").bindMain(window); '+owner);
}
export function integrateUpdater(bundle: string) {
  function one(pattern: RegExp, label: string) {
    const hits = Array.from(bundle.matchAll(pattern));
    verify(hits.length === 1, "integration T3 " + label);
    return hits[0];
  }
  one(/if \(options\.isForceRunAfter\) args\.push\("--force-run"\);/g, "installeur Windows");
  one(/this\.spawnLog\(installerPath, args\)\.catch\(/g, "transmission Windows");
  const moduleName = 'require("./update-bridge.cjs")';
  const quit = one(
    /try:\s*\(\) => ([\w$]+\.autoUpdater)\.quitAndInstall\(isSilent, isForceRunAfter\)/g,
    "redemarrage",
  );
  const check = one(
    /const result = yield\* installDownloadedUpdate\(expectedVersion \?\? retainedVersion \?\? void 0\);/g,
    "validation",
  );
  const state = one(
    /const retainedVersion = \(yield\* ([\w$]+\(updateStateRef\))\)\.downloadedVersion;/g,
    "version",
  );
  const promise = one(
    /return ([\w$]+)\(\(\) => \{\s*token\.cancel\(\);\s*return settled;\s*\}\);/g,
    "attente",
  );
  const available = one(
    /yield\* [\w$]+\(reduceDesktopUpdateStateOnUpdateAvailable\(state, info\.version, checkedAt, releaseNotes, omittedReleaseCount\)\);/g,
    "nouveautes",
  );
  const ready = one(
    /yield\* [\w$]+\(downloadedFileRef, [\w$]+\(info\.downloadedFile\)\);/g,
    "telechargement",
  );
  const gate =
    "if (retainedVersion !== null && (expectedVersion === void 0 || expectedVersion === retainedVersion) && !(yield* " +
    promise[1] +
    "(() => " +
    moduleName +
    ".allow(retainedVersion, " +
    quit[1] +
    ".installerPath)))) return {accepted:false,completed:false,failed:false,state:yield* " +
    state[1] +
    "};\n\t\t";
  let code = replaceOnce(
    bundle,
    available[0],
    moduleName + ".review(info.version);\n\t\t\t" + available[0],
  );
  code = replaceOnce(
    code,
    ready[0],
    moduleName +
      ".downloaded(info.version, info.downloadedFile || " +
      quit[1] +
      ".installerPath);\n\t\t\t" +
      ready[0],
  );
  code = replaceOnce(code, check[0], gate + check[0]);
  code = replaceOnce(
    code,
    quit[0],
    "try: () => " + moduleName + ".install(" + quit[1] + ", isSilent, isForceRunAfter)",
  );
  return code;
}
export async function packageWindows({
  repo,
  source,
  stage,
  version,
  commit,
  progress,
}: {
  repo: string;
  source: string;
  stage: string;
  version: string;
  commit: string;
  progress?: ((message: string) => void) | undefined;
}) {
  const fork = join(repo, "melvyn");
  const web = join(repo, "apps", "web", "dist");
  const app = join(source, "app.asar");
  const desktop = join("apps", "desktop", "dist-electron");
  const client = join("apps", "server", "dist", "client");
  const manifest = JSON.parse(extractFile(app, "package.json").toString("utf8"));
  assert(releasePattern.test(version) && version === manifest.version);
  assert(
    objectId.test(commit) &&
      /^[a-f0-9]{12,40}$/.test(manifest.t3codeCommitHash) &&
      commit.startsWith(manifest.t3codeCommitHash),
  );
  assert(existsSync(join(web, "index.html")));
  assert(!existsSync(join(stage, "server.asar")) && !existsSync(join(stage, "app.asar")));
  mkdirSync(stage, { recursive: true });
  const bridge = stripTypeScriptTypes(
    readFileSync(join(import.meta.dirname, "update-bridge.cts"), "utf8"),
  );
  const readStatus =
    "if(location.protocol==='t3code:' && location.hostname==='app' && process.isMainFrame){const {contextBridge,ipcRenderer}=require('electron');contextBridge.exposeInMainWorld('t3PersonalUpdates',{read:()=>ipcRenderer.invoke('t3-personal-update-status')});}";
  const text = (name: string) => extractFile(app, join(desktop, name)).toString("utf8");
  const ipc = readFileSync(join(fork, "desktop", "relations.cjs"), "utf8");
  const preload = readFileSync(join(fork, "desktop", "preload-subchat.cjs"), "utf8");
  const localProfile =
    "process.env.T3CODE_HOME?.trim() || join(require('node:os').homedir(), '.t3')";
  progress?.("Intégration des commandes de la fenêtre");
  const windowMain = readFileSync(join(fork,"desktop","atelier-main.cjs"),"utf8");
  const windowPreload = readFileSync(join(fork,"desktop","preload-atelier.cjs"),"utf8");
  const edits = new Map(
    [
      ["update-bridge.cjs",bridge], ["atelier-main.cjs",windowMain], ["team-read.cjs",readFileSync(join(fork,"desktop","team-read.cjs"),"utf8")], ["team-skill.cjs",readFileSync(join(fork,"desktop","team-skill.cjs"),"utf8")], ["github-activity.cjs", readFileSync(join(fork,"desktop","github-activity.cjs"),"utf8")],
      [
        "boot.cjs",
        'require("./atelier-main.cjs");\nrequire("./relations.cjs");\nrequire("./update-bridge.cjs");\n' + text("boot.cjs"),
      ],
      ["relations.cjs", replaceOnce(ipc, "process.env.T3CODE_HOME", localProfile)],
      [
        "preload.cjs",
        text("preload.cjs") +
          "\n" +
          windowPreload + "\n" + readStatus +
          "\n" +
          replaceOnce(
            preload,
            "const {contextBridge",
            "try { if (localStorage.getItem('t3.sidebar.view') === null) localStorage.setItem('t3.sidebar.view', JSON.stringify('status')); } catch {}\n  const {contextBridge",
          ),
      ],
      [
        "main.cjs",
        replaceOnce(
          replaceOnce(
            integrateCaption(integrateUpdater(text("main.cjs"))).replace(
              "const WINDOWS_TITLEBAR_HEIGHT = 40;",
              "const WINDOWS_TITLEBAR_HEIGHT = 56;",
            ),
            "yield* electronApp.setName(`${environment.branding.baseName} ${environment.branding.stageLabel}`);",
            'yield* electronApp.setName("T3 Code");',
          ),
          "displayName: `${APP_BASE_NAME} (${stageLabel})`",
          "displayName: APP_BASE_NAME",
        ),
      ],
    ].map(([name, value]) => [join(desktop, name), Buffer.from(value)] as const),
  );

  progress?.("Vérification des modules");
  for (const [filename, contents] of edits) new Script(contents.toString("utf8"), { filename });
  function bufferFile(path: string, data: Buffer, unpacked: boolean, mode = 0o644): AsarStreamType {
    return {
      type: "file",
      path,
      unpacked,
      stat: { size: data.length, mode },
      streamGenerator: () => Readable.from([data]),
    };
  }
  function fromDisk(path: string, file: string, unpacked: boolean): AsarStreamType {
    return {
      type: "file",
      path,
      unpacked,
      stat: statSync(file),
      streamGenerator: () => createReadStream(file),
    };
  }
  function customWeb(): AsarStreamType[] {
    const result: AsarStreamType[] = [{ type: "directory", path: client, unpacked: false }];
    for (const item of readdirSync(web, { recursive: true, withFileTypes: true })) {
      const file = join(item.parentPath, item.name);
      const path = join(client, relative(web, file));
      if (item.isDirectory()) result.push({ type: "directory", path, unpacked: false });
      else if (item.isFile() && !item.name.endsWith(".map")) {
        const native = join(source, "server.asar.unpacked", path);
        const unpacked =
          statSync(file).size >= 5 * 1024 * 1024 &&
          existsSync(native) &&
          readFileSync(native).equals(readFileSync(file));
        result.push(fromDisk(path, file, unpacked));
      } else assert(!item.isSymbolicLink());
    }
    return result;
  }
  async function pack(name: "app" | "server") {
    const original = join(source, name + ".asar");
    const dest = join(stage, basename(original));
    const streams: AsarStreamType[] = [];
    const files = listPackage(original, { isPack: false }).map((p) => p.slice(1));
    for (const path of files) {
      if (name === "server" && (path === client || path.startsWith(client + sep))) continue;
      const entry = statFile(original, path, false);
      if ("link" in entry) throw Error("Unexpected symlink in official app");
      if ("files" in entry) {
        streams.push({ type: "directory", path, unpacked: entry.unpacked ?? false });
      } else if (entry.unpacked) {
        checkPath(source, join(original + ".unpacked", path));
        streams.push(fromDisk(path, join(original + ".unpacked", path), true));
      } else {
        const replacement = name === "app" ? edits.get(path) : undefined;
        streams.push(
          bufferFile(
            path,
            replacement ?? extractFile(original, path),
            false,
            entry.executable ? 0o755 : 0o644,
          ),
        );
      }
    }
    if (name === "server") streams.push(...customWeb());
    else
      for (const [path, data] of edits)
        if (!files.includes(path)) streams.push(bufferFile(path, data, false));
    progress?.("Création de " + name + ".asar");
    await createPackageFromStreams(dest, streams);
    progress?.("Vérification de " + name + ".asar");
    for (const entry of streams) {
      if (entry.type !== "file") continue;
      const file = statFile(dest, entry.path);
      assert(
        "size" in file && file.size === entry.stat.size && !!file.unpacked === entry.unpacked,
        entry.path,
      );
      const expected =
        name === "app" && edits.has(entry.path)
          ? edits.get(entry.path)
          : name === "server" && entry.path.startsWith(client + sep)
            ? readFileSync(join(web, relative(client, entry.path)))
            : extractFile(original, entry.path);
      assert(
        expected && extractFile(dest, entry.path).equals(expected),
        "Validation failed: " + entry.path,
      );
    }
    uncacheAll();
  }
  await pack("app");
  await pack("server");
}
