import { createHash, randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  constants,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  realpathSync,
  renameSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, relative, resolve, sep, toNamespacedPath } from "node:path";
import { isDeepStrictEqual } from "node:util";

export type Mode = "original" | "custom";
export type Layout = {
  home: string;
  program: string;
  preferences: string;
  vault: string;
  roaming: string;
};
export type Settings = Record<string, unknown>;
export type Signature = { original: string[]; custom: string[]; unpacked: string[]; exe: string };
export const asars = ["app.asar", "server.asar"];
export const executable = "T3 Code (Beta).exe";
export const theme = join("themes", "claude-code.json");
export const prefFiles = ["client-settings.json", "settings.json"];
export const providers = [".codex", ".claude"];
export const preferenceStage = "reglages-en-attente";
const templateFiles = ["original", "custom"].flatMap((mode) =>
  [
    ...prefFiles,
    theme,
    ...providers.flatMap((p) =>
      ["SKILL.md", join("agents", "openai.yaml")].map((f) => join(p, "skills", "sub-chat", f)),
    ),
  ].map((file) => join(mode, file)),
);
export function verify(value: unknown, code: string): asserts value {
  if (!value) throw new Error("T3/" + code);
}
export function report(error: unknown) {
  const msg = error instanceof Error ? error.message : "";
  const incomplete = "T3/installation incomplete - relancez Installer.cmd avec T3 ferme";
  console.error(
    msg === incomplete || /^T3\/[A-Za-z0-9 -]{1,70}$/.test(msg) ? msg : "T3/operation interrompue",
  );
  process.exitCode = 1;
}
export function production(): Layout {
  const home = homedir();
  const local = process.env.LOCALAPPDATA;
  const roaming = process.env.APPDATA;
  verify(
    process.platform === "win32" && local && roaming && !process.env.T3CODE_HOME,
    "profil Windows requis",
  );
  verify(
    resolve(local).toLowerCase() === join(home, "AppData", "Local").toLowerCase(),
    "profil local inattendu",
  );
  return {
    home,
    program: join(local, "Programs", "t3code"),
    preferences: join(home, ".t3", "userdata"),
    vault: join(local, "T3Code-Melvyn", "windows-0.1.18"),
    roaming: join(roaming, "t3code-v2"),
  };
}
const activeWork = new Map<string, { home: string; identity: string }>();
function directoryIdentity(dir: string) {
  const path = toNamespacedPath(dir);
  const stat = lstatSync(path, { bigint: true });
  verify(
    stat.isDirectory() &&
      !stat.isSymbolicLink() &&
      realpathSync.native(path).toLowerCase() === dir.toLowerCase(),
    "emplacement de travail modifie",
  );
  return [stat.dev, stat.ino, stat.birthtimeNs].join("/");
}
export function workRoot(home: string, root: string) {
  verify(
    home === resolve(home) &&
      root === resolve(root) &&
      root.toLowerCase() === join(home, "AppData", "Local", "T3Code-Melvyn").toLowerCase(),
    "racine de travail inattendue",
  );
  checkPath(home, root);
  directoryIdentity(root);
}
export function createWork(layout: Layout, installation = false) {
  const root = dirname(layout.vault);
  workRoot(layout.home, root);
  const name = installation
    ? "installation-" + randomUUID().slice(0, 12)
    : randomUUID().replaceAll("-", "").slice(0, 14);
  const dir = join(root, "travail", name);
  checkPath(root, dir);
  mkdirSync(dirname(dir), { recursive: true });
  mkdirSync(dir);
  const identity = directoryIdentity(dir);
  save(join(dir, "proprietaire.json"), { name, pid: process.pid });
  activeWork.set(dir, { home: layout.home, identity });
  return { name, dir };
}
export function fileIdentity(path: string, link = false) {
  const stat = lstatSync(toNamespacedPath(path), { bigint: true });
  verify(link ? stat.isSymbolicLink() : stat.isFile(), "type de fichier modifie");
  return [stat.dev, stat.ino, stat.birthtimeNs, stat.size, stat.mtimeNs].join("/");
}
function removeTemporary(path: string, validate: (retry: boolean) => void, directory = false) {
  const target = toNamespacedPath(path);
  for (let i = 0; ; i++) {
    validate(i > 0);
    try {
      if (directory) rmdirSync(target);
      else unlinkSync(target);
      return;
    } catch (error) {
      if (
        i >= 6 ||
        !["EBUSY", "EPERM", "EACCES", "ENOTEMPTY"].includes(
          (error as NodeJS.ErrnoException).code ?? "",
        )
      )
        throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50 * (i + 1));
    }
  }
}
export function recycleWork(root: string, folder: string) {
  const active = activeWork.get(folder);
  const name = basename(folder);
  verify(
    active &&
      /^(?:[0-9a-f]{14}|installation-[a-f0-9]{8}-[a-f0-9]{3})$/.test(name) &&
      folder === join(root, "travail", name),
    "dossier temporaire inattendu",
  );
  const marker = join(folder, "proprietaire.json");
  const verifyOwner = () => {
    workRoot(active.home, root);
    checkPath(root, marker);
    verify(
      directoryIdentity(folder) === active.identity && lstatSync(marker).isFile(),
      "dossier de travail remplace",
    );
    const owner = json(marker);
    verify(owner.name === name && owner.pid === process.pid, "dossier non gere");
  };
  verifyOwner();
  const pending = [folder];
  type Item = { name: string; identity: string; link: boolean };
  const plan: { dir: string; identity: string; files: Item[] }[] = [];
  while (pending.length) {
    const dir = pending.pop()!;
    const identity = directoryIdentity(dir);
    const files: Item[] = [];
    for (const entry of readdirSync(toNamespacedPath(dir), { withFileTypes: true })) {
      const item = join(dir, entry.name);
      verify(dirname(item) === dir && !entry.name.includes(":"), "chemin de travail inattendu");
      if (entry.isSymbolicLink()) {
        verify(
          relative(folder, dir).split(sep).includes("node_modules") ||
            (relative(folder, dir) ===
              join("compilation", "AppData", "Local", "pnpm", "store", "v11", "projects") &&
              /^[0-9a-f]{32}$/.test(entry.name) &&
              readlinkSync(toNamespacedPath(item)).toLowerCase() ===
                join(folder, "src").toLowerCase()),
          "lien de travail inattendu",
        );
      } else if (entry.isDirectory()) {
        pending.push(item);
        continue;
      } else verify(entry.isFile(), "fichier de travail inattendu");
      if (item !== marker)
        files.push({
          name: entry.name,
          identity: fileIdentity(item, entry.isSymbolicLink()),
          link: entry.isSymbolicLink(),
        });
    }
    plan.push({ dir, identity, files });
  }
  verifyOwner();
  for (const { dir, identity, files } of plan.reverse()) {
    const validateDir = () =>
      verify(directoryIdentity(dir) === identity, "dossier de travail remplace");
    validateDir();
    for (const [index, file] of files.entries()) {
      const path = join(dir, file.name);
      removeTemporary(path, (retry) => {
        if (retry) verifyOwner();
        if (retry || (index > 0 && index % 32 === 0)) validateDir();
        verify(fileIdentity(path, file.link) === file.identity, "fichier de travail remplace");
      });
    }
    if (dir === folder)
      removeTemporary(marker, () => {
        verifyOwner();
        verify(readdirSync(folder).length === 1, "dossier de travail modifie");
      });
    removeTemporary(dir, validateDir, true);
  }
  activeWork.delete(folder);
}

export function checkPath(root: string, path: string) {
  const parts = relative(root, path).split(sep).filter(Boolean);
  verify(
    parts.length > 0 && parts.every((x) => x !== ".." && !x.includes(":")),
    "chemin inattendu",
  );
  let current = resolve(root);
  verify(
    existsSync(current) && realpathSync(current).toLowerCase() === current.toLowerCase(),
    "dossier inattendu",
  );
  for (const part of parts) {
    current = join(current, part);
    verify(!lstatSync(current, { throwIfNoEntry: false })?.isSymbolicLink(), "lien inattendu");
  }
}
export function ensureClosed(layout: Layout) {
  if (layout.program !== production().program) return;
  const check = String.raw`Get-Process -ErrorAction Stop | Where-Object { $_.ProcessName -eq 'T3 Code (Beta)' -and $_.Path -eq (Join-Path $env:LOCALAPPDATA 'Programs\t3code\T3 Code (Beta).exe') } | Measure-Object | Select-Object -ExpandProperty Count`;
  const count = execFileSync(
    join(process.env.SystemRoot!, "System32", "WindowsPowerShell", "v1.0", "powershell.exe"),
    ["-NoLogo", "-NonInteractive", "-NoProfile", "-Command", check],
    { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], windowsHide: true, timeout: 15000 },
  ).trim();
  verify(count === "0", "fermez T3 Code puis recommencez");
}
export function digest(data: Buffer | string) {
  return createHash("sha256").update(data).digest("hex");
}
export function fileHash(path: string) {
  return digest(readFileSync(path));
}
export function json(path: string): Settings {
  return settingsFrom(readFileSync(path));
}
export function templateSnapshot(dir: string): Record<string, string | null> {
  return Object.fromEntries(
    templateFiles.map((rel) => {
      const file = join(dir, rel);
      checkPath(dir, file);
      if (!existsSync(file)) return [rel, null];
      verify(lstatSync(file).isFile(), "sauvegarde de preferences invalide");
      return [rel, fileHash(file)];
    }),
  );
}
export function templateManifest(dir: string) {
  const marker = join(dir, "reglages.json");
  checkPath(dir, marker);
  if (!existsSync(marker)) {
    verify(!existsSync(join(dir, preferenceStage)), "sauvegarde de preferences interrompue");
    return;
  }
  const state = json(marker);
  if (state.schema === 1 && state.files === undefined) return;
  const files = state.files as Record<string, string | null>;
  verify(
    state.schema === 2 &&
      files &&
      typeof files === "object" &&
      !Array.isArray(files) &&
      Object.keys(files).length === templateFiles.length &&
      templateFiles.every(
        (rel) =>
          files[rel] === null ||
          (typeof files[rel] === "string" && /^[a-f0-9]{64}$/.test(files[rel])),
      ) &&
      ["original", "custom"].every((mode) => prefFiles.every((file) => files[join(mode, file)])) &&
      files[join("custom", theme)],
    "inventaire de preferences invalide",
  );
  return files;
}
export function verifyTemplates(dir: string) {
  const files = templateManifest(dir);
  if (files)
    verify(isDeepStrictEqual(files, templateSnapshot(dir)), "sauvegarde de preferences modifiee");
}
function settingsFrom(bytes: Buffer): Settings {
  const value = JSON.parse(bytes.toString("utf8").replace(/^\uFEFF/, ""));
  verify(value && typeof value === "object" && !Array.isArray(value), "configuration invalide");
  return value;
}
export function save(path: string, data: unknown) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(data, null, 2) + "\n", { flag: "wx", flush: true });
}
export function cloneFile(from: string, to: string) {
  verify(!existsSync(to) && lstatSync(from).isFile(), "copie non disponible");
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to, constants.COPYFILE_EXCL);
  verify(fileHash(from) === fileHash(to), "copie incorrecte");
}
export function moveVerified(home: string, source: string, destination: string, expected: string) {
  checkPath(home, source);
  checkPath(home, destination);
  verify(
    !existsSync(destination) && lstatSync(source).isFile() && /^[a-f0-9]{64}$/.test(expected),
    "un fichier a change",
  );
  const script = `$ErrorActionPreference='Stop'
$file=[IO.File]::Open($env:ATELIER_FROM,[IO.FileMode]::Open,[IO.FileAccess]::Read,([IO.FileShare]::Read -bor [IO.FileShare]::Delete))
try {
  $hash=[Security.Cryptography.SHA256]::Create()
  try {
    if([BitConverter]::ToString($hash.ComputeHash($file)).Replace('-','') -ne $env:ATELIER_EXPECTED){throw 'changed'}
    [IO.File]::Move($env:ATELIER_FROM,$env:ATELIER_TO)
  } finally { $hash.Dispose() }
} finally { $file.Dispose() }`;
  const system = process.env.SystemRoot!;
  try {
    execFileSync(
      join(system, "System32", "WindowsPowerShell", "v1.0", "powershell.exe"),
      ["-NoLogo", "-NonInteractive", "-NoProfile", "-Command", script],
      {
        env: {
          SystemRoot: system,
          WINDIR: system,
          ATELIER_FROM: source,
          ATELIER_TO: destination,
          ATELIER_EXPECTED: expected,
        },
        windowsHide: true,
        stdio: "ignore",
        timeout: 30000,
      },
    );
  } catch {
    throw Error("T3/deplacement interrompu ou fichier modifie");
  }
  checkPath(home, destination);
  verify(
    lstatSync(destination).isFile() && fileHash(destination) === expected,
    "un fichier a change",
  );
}
export function binaryMode(resources: string, signature: Signature): Mode {
  const ids = asars.map((f) => fileHash(join(resources, f)));
  if (isDeepStrictEqual(ids, signature.original)) return "original";
  if (isDeepStrictEqual(ids, signature.custom)) return "custom";
  throw new Error("T3/autre version ou installation modifiee");
}
export function nativeSignature(home: string, program: string) {
  checkPath(home, join(program, executable));
  const folder = join(program, "resources");
  const unpacked = asars.map((name) => {
    checkPath(home, join(folder, name));
    const tree = join(folder, name + ".unpacked");
    checkPath(home, tree);
    const files: string[] = [];
    const visit = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        verify(!entry.isSymbolicLink(), "lien dans les ressources");
        const file = join(dir, entry.name);
        if (entry.isDirectory()) visit(file);
        else {
          verify(entry.isFile(), "type de ressource inconnu");
          files.push(relative(tree, file));
        }
      }
    };
    visit(tree);
    return digest(
      files
        .sort()
        .map((file) => file + "|" + fileHash(join(tree, file)))
        .join("\n"),
    );
  });
  return { exe: fileHash(join(program, executable)), unpacked };
}
export function verifyShell(layout: Layout, signature: Signature) {
  const native = nativeSignature(layout.home, layout.program);
  verify(native.exe === signature.exe, "autre version de T3 Code");
  verify(isDeepStrictEqual(native.unpacked, signature.unpacked), "composants Windows inattendus");
}
export function inspect(layout: Layout, signature: Signature): Mode {
  verifyShell(layout, signature);
  return binaryMode(join(layout.program, "resources"), signature);
}
export const keys: Record<string, string[]> = {
  "settings.json": ["threadGroupsEnabled", "favorites", "defaultTheme", "defaultAppearance"],
  "client-settings.json": [
    "boringSidebarEnabled",
    "boringSidebarMultilineRows",
    "sidebarProjectGroupingMode",
    "sidebarProjectSortOrder",
    "sidebarThreadSortOrder",
    "followUpBehavior",
    "toolCallVisibility",
    "browserLinkTarget",
    "browserSearchEngine",
    "confirmQuit",
    "confirmThreadArchive",
    "threadDetailsItems",
    "panelAnimationDurationMs",
    "composerRichTextEnabled",
    "diffFilesCollapsed",
    "sidebarWorkingShelfEnabled",
    "sendShortcut",
    "showSkillsInSlashMenu",
  ],
};
export const atelierPanelDuration = 200;
export function defaultPanelDuration(value: unknown) {
  return value === undefined || value === 0;
}
function assign(target: Settings, source: Settings, k: string) {
  if (Object.hasOwn(source, k)) target[k] = source[k];
  else delete target[k];
}
export function merged(file: string, now: Settings, from: Settings, to: Settings) {
  const result = { ...now };
  for (const k of keys[file]) {
    if (isDeepStrictEqual(from[k], to[k])) continue;
    if (k === "panelAnimationDurationMs") {
      const activate =
        to[k] === atelierPanelDuration && defaultPanelDuration(from[k]) && defaultPanelDuration(now[k]);
      const restore =
        from[k] === atelierPanelDuration && now[k] === from[k] && defaultPanelDuration(to[k]);
      if (activate || restore) assign(result, to, k);
      continue;
    }
    if (k === "threadDetailsItems" && now[k] && typeof now[k] === "object") {
      const a = (from[k] ?? {}) as Settings,
        b = (to[k] ?? {}) as Settings;
      const item = { ...(now[k] as Settings) };
      for (const field of new Set([...Object.keys(a), ...Object.keys(b)])) {
        if (isDeepStrictEqual(item[field], a[field]) && !isDeepStrictEqual(a[field], b[field]))
          assign(item, b, field);
      }
      result[k] = item;
    } else if (isDeepStrictEqual(now[k], from[k]) || (!(k in from) && now[k] === "")) {
      assign(result, to, k);
      if (k === "defaultTheme" || k === "defaultAppearance") {
        result[k] ??= "";
        result[k + "SetAt"] = new Date().toISOString();
      }
    }
  }
  return result;
}
type Change = { target: string; source?: string; previous?: string; next?: string };
export function switchMode(
  layout: Layout,
  mode: Mode,
  simulateFailure: boolean,
  options: { signature: Signature; templates?: string; resourcesOnly?: boolean; quiet?: boolean },
  onPrepared?: (id: string) => void,
) {
  const signature = options.signature;
  const templates = options.templates ?? layout.vault;
  ensureClosed(layout);
  const from = inspect(layout, signature);
  verify(from !== mode, "version deja active");
  const id = randomUUID();
  const history = join(layout.vault, "historique", id);
  checkPath(layout.home, history);
  const incoming = join(layout.vault, mode);
  const outgoing = join(layout.vault, from);
  verify(
    binaryMode(join(incoming, "resources"), signature) === mode &&
      binaryMode(join(outgoing, "resources"), signature) === from,
    "sauvegarde non conforme",
  );
  const changes: Change[] = [];
  function plan(target: string, source: string | undefined, previous: string | undefined) {
    checkPath(layout.home, target);
    if (source) checkPath(layout.home, source);
    const next = source ? fileHash(source) : undefined;
    if (previous !== next) changes.push({ target, source, previous, next });
  }
  for (const [index, name] of asars.entries())
    plan(
      join(layout.program, "resources", name),
      join(incoming, "resources", name),
      signature[from][index],
    );
  const retained: string[] = [];
  if (!options.resourcesOnly) {
    checkPath(layout.home, templates);
    verifyTemplates(templates);
    const oldSettings = join(templates, from);
    const newSettings = join(templates, mode);
    for (const file of prefFiles) {
      const target = join(layout.preferences, file);
      checkPath(layout.home, target);
      const bytes = existsSync(target) ? readFileSync(target) : undefined;
      const result = merged(
        file,
        bytes ? settingsFrom(bytes) : {},
        json(join(oldSettings, file)),
        json(join(newSettings, file)),
      );
      const source = join(history, "reglages", file);
      save(source, result);
      plan(target, source, bytes ? digest(bytes) : undefined);
    }
    function optionalGroup(root: string, paths: readonly string[]) {
      const files = paths.map((rel) => {
        const target = join(root, rel);
        const expected = join(oldSettings, rel);
        const source = join(newSettings, rel);
        for (const f of [target, expected, source]) checkPath(layout.home, f);
        const previous = existsSync(target) ? fileHash(target) : undefined;
        const changed = previous !== (existsSync(expected) ? fileHash(expected) : undefined);
        return { rel, target, source: existsSync(source) ? source : undefined, previous, changed };
      });
      const edited = files.filter((file) => file.changed);
      if (edited.length) {
        retained.push(...edited.map((file) => file.rel));
        return;
      }
      for (const file of files) plan(file.target, file.source, file.previous);
    }
    optionalGroup(layout.preferences, [theme]);
    for (const agent of providers) {
      const folder = join(agent, "skills", "sub-chat");
      const skill = join(folder, "SKILL.md");
      const managed = join(templates, "custom", skill);
      checkPath(layout.home, managed);
      if (existsSync(managed))
        optionalGroup(layout.home, [skill, join(folder, "agents", "openai.yaml")]);
    }
  }
  const stage = (i: number) => join(history, "stage", String(i));
  const old = (i: number) => join(history, "avant", String(i));
  for (const [i, item] of changes.entries()) {
    if (item.source) cloneFile(item.source, stage(i));
    mkdirSync(dirname(item.target), { recursive: true });
  }
  save(join(history, "operations.json"), {
    schema: 1,
    mode,
    from,
    changes: changes.map((item) => ({
      file: relative(layout.home, item.target),
      before: item.previous ?? null,
      after: item.next ?? null,
    })),
  });
  mkdirSync(dirname(old(0)), { recursive: true });
  if (!options.resourcesOnly) verifyTemplates(templates);
  ensureClosed(layout);
  verify(binaryMode(join(layout.program, "resources"), signature) === from, "la version a change");
  onPrepared?.(id);
  const reversals: (() => void)[] = [];
  try {
    for (const [i, item] of changes.entries()) {
      verify(
        item.previous === (existsSync(item.target) ? fileHash(item.target) : undefined),
        "un fichier a change",
      );
      const { previous, next } = item;
      if (previous) {
        moveVerified(layout.home, item.target, old(i), previous);
        reversals.push(() => moveVerified(layout.home, old(i), item.target, previous));
      }
      if (next) {
        moveVerified(layout.home, stage(i), item.target, next);
        reversals.push(() => moveVerified(layout.home, item.target, stage(i), next));
      }
      verify(
        item.next === (existsSync(item.target) ? fileHash(item.target) : undefined),
        "verification de fichier",
      );
      if (simulateFailure && i === Math.min(2, changes.length - 1)) throw new Error("T3/test");
    }
    verify(inspect(layout, signature) === mode, "verification finale");
    const receipt = join(history, "recu.tmp");
    save(receipt, { mode, at: new Date().toISOString(), changes: changes.length });
    renameSync(receipt, join(history, "termine.json"));
  } catch (error) {
    let failed = false;
    for (const run of reversals.reverse()) {
      try {
        run();
      } catch {
        failed = true;
      }
    }
    verify(!failed, "restauration manuelle requise");
    throw error;
  }
  if (options.quiet) return;
  console.log(mode === "custom" ? "Atelier actif." : "Interface officielle active.");
  if (retained.length) console.log("Fichiers personnalises conserves", retained.length);
}
