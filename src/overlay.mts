import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { checkPath, digest, fileHash, save, verify } from "./switch.mts";

export const baseline = "54edf6af83e72fefa86c2977afdd762b9075101c";
export const trialRevision = "94365f1acc36a90cb04ddf3430b3b38ed7572b57";
export const releasePattern = /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/;
export const official = "https://github.com/pingdotgg/t3code.git";
export const objectId = /^[a-f0-9]{40}$/;
const sha = /^[a-f0-9]{64}$/;
export function isNewer(next: string, current: string) {
  if (!releasePattern.test(next) || !releasePattern.test(current)) return false;
  const a = next.split(".").map(Number),
    b = current.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}
export function isolatedEnvironment(home: string) {
  const sys = process.env.SystemRoot!;
  const exe = dirname(process.execPath);
  const local = join(home, "AppData", "Local"),
    roaming = join(home, "AppData", "Roaming"),
    tmp = join(home, "Temp");
  for (const d of [local, roaming, tmp]) mkdirSync(d, { recursive: true });
  const env: Record<string, string> = {};
  for (const key of [
    "SystemRoot",
    "WINDIR",
    "SYSTEMDRIVE",
    "COMSPEC",
    "PATHEXT",
    "OS",
    "ProgramFiles",
    "ProgramFiles(x86)",
    "ProgramW6432",
    "PROGRAMDATA",
    "NUMBER_OF_PROCESSORS",
    "PROCESSOR_ARCHITECTURE",
    "COMPUTERNAME",
    "PUBLIC",
  ]) {
    if (process.env[key]) env[key] = process.env[key]!;
  }
  return {
    ...env,
    HOME: home,
    USERPROFILE: home,
    LOCALAPPDATA: local,
    APPDATA: roaming,
    Temp: tmp,
    TMP: tmp,
    PATH: [
      exe,
      join(sys, "System32"),
      sys,
      join(sys, "System32", "WindowsPowerShell", "v1.0"),
      dirname(gitExe),
    ].join(";"),
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_GLOBAL: "NUL",
    GIT_TERMINAL_PROMPT: "0",
    GIT_ALLOW_PROTOCOL: "https",
    GCM_INTERACTIVE: "never",
    GIT_LFS_SKIP_SMUDGE: "1",
    CI: "true",
    NODE_OPTIONS: "--max-old-space-size=8192",
    PNPM_CONFIG_MANAGE_PACKAGE_MANAGER_VERSIONS: "false",
    PNPM_CONFIG_PACKAGE_MANAGER_STRICT: "false",
    PNPM_CONFIG_IGNORE_SCRIPTS: "true",
    COREPACK_ENABLE_PROJECT_SPEC: "0",
    RAYON_NUM_THREADS: "4",
    GOMAXPROCS: "3",
    T3CODE_TELEMETRY_DISABLED: "true",
    DO_NOT_TRACK: "1",
    NO_COLOR: "1",
    USERNAME: "T3Build",
  };
}
const gitExe = join(process.env.ProgramFiles!, "Git", "cmd", "git.exe");
const gitOptions = [
  "-c",
  "credential.helper=",
  "-c",
  "http.sslBackend=schannel",
  "-c",
  "core.autocrlf=false",
  "-c",
  "core.longpaths=true",
  "-c",
  "core.hooksPath=NUL",
];
export function git(cwd: string, args: string[], input?: string, conflicts = false) {
  const env: Record<string, string> = {
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_GLOBAL: "NUL",
    GIT_TERMINAL_PROMPT: "0",
    GIT_ALLOW_PROTOCOL: "https",
    GCM_INTERACTIVE: "never",
    GIT_LFS_SKIP_SMUDGE: "1",
  };
  for (const key of [
    "SystemRoot",
    "WINDIR",
    "SYSTEMDRIVE",
    "COMSPEC",
    "PATHEXT",
    "TEMP",
    "TMP",
    "OS",
    "ProgramFiles",
    "ProgramFiles(x86)",
    "ProgramW6432",
    "PROGRAMDATA",
    "NUMBER_OF_PROCESSORS",
    "PROCESSOR_ARCHITECTURE",
    "LOCALAPPDATA",
    "USERPROFILE",
    "APPDATA",
  ]) {
    if (process.env[key]) env[key] = process.env[key]!;
  }
  env.PATH = [dirname(gitExe), join(env.SystemRoot, "System32"), env.SystemRoot].join(";");
  const r = spawnSync(gitExe, [...gitOptions, ...args], {
    env,
    cwd,
    input,
    windowsHide: true,
    timeout: 300000,
    maxBuffer: 40 * 1024 * 1024,
  });
  verify(
    !r.error &&
      r.status !== null &&
      (r.status === 0 || (conflicts && r.status > 0 && r.status <= 127)),
    "lecture des sources Git",
  );
  return { data: r.stdout, status: r.status };
}
export function checkout(folder: string, version: string, short: string) {
  verify(releasePattern.test(version) && /^[a-f0-9]{12,40}$/.test(short), "revision attendue");
  verify(!existsSync(folder), "dossier de compilation occupe");
  mkdirSync(dirname(folder), { recursive: true });
  git(dirname(folder), [
    "clone",
    "--quiet",
    "--depth=1",
    "--single-branch",
    "--branch",
    "v" + version,
    official,
    folder,
  ]);
  const id = git(folder, ["rev-parse", "HEAD"]).data.toString().trim();
  verify(objectId.test(id) && id.startsWith(short), "les sources divergent du programme signe");
  return id;
}
export function allowed(path: string) {
  return (
    /^(?:apps\/web\/src\/|packages\/client-runtime\/src\/|melvyn\/(?:desktop|settings|themes|skills\/sub-chat)\/|third-party-licenses\.config\.json$)/.test(
      path,
    ) &&
    path.length < 240 &&
    path
      .split("/")
      .every(
        (part) =>
          /^[a-zA-Z0-9_$@(][\w.$+@()-]*$/.test(part) &&
          !part.endsWith(".") &&
          !/^(aux|con|prn|nul|com\d|lpt\d)(\.|$)/i.test(part),
      )
  );
}
export type FileEntry = { path: string; original: string | null; personal: string };
export type Inventory = { format: 1; commit: string; version: string; files: FileEntry[] };
function put(root: string, path: string, content: Buffer) {
  const target = join(root, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content, { flag: "wx" });
}
export function tracked(repo: string, commit: string) {
  verify(objectId.test(commit), "revision invalide");
  const names = (args: string[]) => git(repo, args).data.toString().split("\0").filter(Boolean);
  return [
    ...new Set([
      ...names(["diff", "--name-only", "--no-renames", "-z", commit]),
      ...names(["ls-files", "--others", "--exclude-standard", "-z"]),
    ]),
  ]
    .filter(allowed)
    .sort();
}
export function capture(
  dest: string,
  repo: string,
  commit: string,
  version: string,
  paths = tracked(repo, commit),
) {
  verify(
    objectId.test(commit) &&
      releasePattern.test(version) &&
      paths.length > 0 &&
      paths.every(allowed) &&
      !existsSync(dest),
    "base de personnalisation",
  );
  const blobs = git(
    repo,
    ["cat-file", "--batch"],
    paths.map((p) => commit + ":" + p + "\n").join(""),
  ).data;
  let offset = 0;
  const files: FileEntry[] = [];
  for (const path of paths) {
    checkPath(repo, join(repo, path));
    verify(lstatSync(join(repo, path)).isFile(), "fichier de personnalisation absent");
    const personal = readFileSync(join(repo, path));
    const end = blobs.indexOf(10, offset);
    verify(end > offset, "liste Git incomplete");
    const header = blobs.subarray(offset, end).toString();
    offset = end + 1;
    let original: Buffer | null = null;
    if (header !== commit + ":" + path + " missing") {
      const match = /^[0-9a-f]{40} blob (\d+)$/.exec(header);
      verify(match, "objet Git inattendu");
      original = blobs.subarray(offset, offset + Number(match[1]));
      offset += original.length + 1;
      verify(blobs[offset - 1] === 10, "objet Git incomplet");
      put(dest, "original/" + path, original);
    }
    put(dest, "personal/" + path, personal);
    files.push({ path, original: original ? digest(original) : null, personal: digest(personal) });
  }
  verify(offset === blobs.length, "inventaire incomplet");
  const inventory: Inventory = { format: 1, commit, version, files };
  save(join(dest, "manifest.json"), inventory);
  return inventory;
}
export function inventory(dir: string, expected?: string): Inventory {
  const path = join(dir, "manifest.json");
  checkPath(dir, path);
  if (expected) verify(fileHash(path) === expected, "inventaire modifie");
  const info: Inventory = JSON.parse(readFileSync(path, "utf8"));
  verify(
    info.format === 1 &&
      objectId.test(info.commit) &&
      releasePattern.test(info.version) &&
      info.files.length > 0 &&
      info.files.length <= 1024,
    "inventaire illisible",
  );
  const names = new Set<string>();
  for (const f of info.files) {
    verify(
      allowed(f.path) && !names.has(f.path.toLowerCase()),
      "fichier de personnalisation inattendu",
    );
    names.add(f.path.toLowerCase());
    for (const mode of ["original", "personal"] as const) {
      const file = join(dir, mode, f.path);
      checkPath(dir, file);
      const hash = f[mode];
      verify(
        mode === "original" && hash === null
          ? !existsSync(file)
          : !!hash && sha.test(hash) && lstatSync(file).isFile() && fileHash(file) === hash,
        "source de personnalisation modifiee",
      );
    }
  }
  return info;
}
export type Merge = {
  changes: Map<string, Buffer>;
  conflicts: string[];
  overlap: number;
  adopted: number;
};
export function planMerge(dir: string, repo: string, info: Inventory, diagnostics?: string): Merge {
  const changes = new Map<string, Buffer>(),
    conflicts: string[] = [];
  let overlap = 0,
    adopted = 0;
  for (const f of info.files) {
    const path = join(repo, f.path);
    checkPath(repo, path);
    const personal = join(dir, "personal", f.path),
      original = join(dir, "original", f.path);
    const exists = existsSync(path);
    verify(!exists || lstatSync(path).isFile(), "source cible non reguliere");
    const upstream = exists ? fileHash(path) : null;
    if (upstream === f.personal || f.original === f.personal) {
      adopted++;
      continue;
    }
    if (upstream === f.original) {
      changes.set(f.path, readFileSync(personal));
      continue;
    }
    overlap++;
    if (
      exists &&
      f.original &&
      ![path, personal, original].some((file) => readFileSync(file).includes(0))
    ) {
      let merged: Buffer | undefined;
      for (const algorithm of ["histogram", "patience", "minimal", "myers"]) {
        const result = git(
          repo,
          [
            "merge-file",
            "--stdout",
            "--zdiff3",
            "--diff-algorithm=" + algorithm,
            "-L",
            "T3",
            "-L",
            "BASE",
            "-L",
            "PERSO",
            path,
            original,
            personal,
          ],
          undefined,
          true,
        );
        merged = result.data;
        if (!result.status) {
          changes.set(f.path, merged);
          break;
        }
      }
      if (changes.has(f.path)) continue;
      if (diagnostics && merged) put(diagnostics, f.path, merged);
    }
    conflicts.push(f.path);
  }
  return { changes, conflicts, overlap, adopted };
}
export function applyMerge(repo: string, plan: Merge) {
  verify(plan.conflicts.length === 0, "conflit de personnalisation");
  for (const [path, data] of plan.changes) {
    verify(allowed(path), "chemin inattendu");
    const target = join(repo, path);
    checkPath(repo, target);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, data);
    verify(fileHash(target) === digest(data), "application incomplete");
  }
}
