import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { allowed, baseline, capture, git, inventory, official, trialRevision } from "./overlay.mts";
import { checkPath, digest, fileHash, verify } from "./switch.mts";

type ChangeSet = {
  files: number;
  revision: string;
  version: string;
  manifest: string;
  patch: string;
  binaries: Record<string, string>;
};
const voiceSource =
  "https://raw.githubusercontent.com/Melvynx/t3code-custom/2c7ebeef35f137c04e9b90f9e8bb92f850d41562/";
const targets = { base: baseline, compatibilite: trialRevision };
export const revisions = Object.keys(targets) as (keyof typeof targets)[];
export function readChanges(directory: string, key: keyof typeof targets) {
  const patch = resolve(directory, key + ".patch");
  const metadata = resolve(directory, key + ".json");
  checkPath(directory, patch);
  checkPath(directory, metadata);
  const info: ChangeSet = JSON.parse(readFileSync(metadata, "utf8"));
  verify(
    info.revision === targets[key] &&
      info.version === "0.1.18" &&
      /^[a-f0-9]{64}$/.test(info.manifest) &&
      info.patch === fileHash(patch),
    "correctif non reconnu",
  );
  const text = readFileSync(patch, "utf8");
  const paths = Array.from(text.matchAll(/^diff --git a\/(\S+) b\/(\S+)$/gm), (m) => {
    verify(m[1] === m[2] && allowed(m[1]), "nom de fichier non pris en charge");
    return m[1];
  });
  const wasm = Object.entries(info.binaries);
  verify(
    wasm.length === 2 &&
      wasm.every(
        ([name, hash]) =>
          /^apps\/web\/src\/speech\/tinyAsr\/vendor\/tinyasr(-relaxed)?\.wasm$/.test(name) &&
          /^[a-f0-9]{64}$/.test(hash),
      ),
    "module vocal inattendu",
  );
  paths.push(...Object.keys(info.binaries));
  paths.sort();
  verify(
    Number.isSafeInteger(info.files) &&
      info.files > 140 &&
      paths.length === info.files &&
      new Set(paths.map((p) => p.toLowerCase())).size === paths.length,
    "correctif incomplet",
  );
  return { patch, info, paths };
}
async function voiceModule(path: string, hash: string) {
  const response = await fetch(voiceSource + path, {
    redirect: "error",
    signal: AbortSignal.timeout(60000),
  });
  verify(
    response.ok && Number(response.headers.get("content-length")) <= 2000000,
    "telechargement du module vocal",
  );
  const bytes = Buffer.from(await response.arrayBuffer());
  verify(bytes.length <= 2000000 && digest(bytes) === hash, "module vocal modifie");
  return bytes;
}
export async function materialize(
  directory: string,
  scratch: string,
  progress: (index: number) => void = () => {},
) {
  const sources = join(scratch, "sources");
  const models = new Map<string, Buffer>();
  for (const [index, key] of revisions.entries()) {
    progress(index);
    const { info, patch, paths } = readChanges(directory, key);
    const repo = join(scratch, "git-" + key);
    checkPath(scratch, repo);
    verify(!existsSync(repo) && !existsSync(join(sources, key)), "preparation deja presente");
    mkdirSync(repo);
    git(repo, ["init", "--quiet"]);
    git(repo, ["fetch", "--quiet", "--depth=1", "--no-tags", official, info.revision]);
    verify(
      git(repo, ["rev-parse", "FETCH_HEAD"]).data.toString().trim() === info.revision,
      "revision amont differente",
    );
    const present = git(repo, ["ls-tree", "-r", "-z", "--name-only", info.revision, "--", ...paths])
      .data.toString()
      .split("\0")
      .filter(Boolean);
    verify(present.length > 0 && present.every((p) => paths.includes(p)), "liste git inattendue");
    git(repo, ["restore", "--source=" + info.revision, "--worktree", "--", ...present]);
    git(repo, ["apply", "--check", "--whitespace=nowarn", patch]);
    git(repo, ["apply", "--whitespace=nowarn", patch]);
    for (const [path, hash] of Object.entries(info.binaries)) {
      const buffer = models.get(hash) ?? (await voiceModule(path, hash));
      models.set(hash, buffer);
      const file = join(repo, path);
      checkPath(repo, file);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, buffer, { flag: "wx" });
    }
    const output = join(sources, key);
    capture(output, repo, info.revision, info.version, paths);
    inventory(output, info.manifest);
  }
  return sources;
}
