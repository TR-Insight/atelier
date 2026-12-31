import { mkdirSync, existsSync, readdirSync, lstatSync, renameSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";
import { checkPath, cloneFile, fileHash, save, verify } from "./switch.mts";
import { readChanges, revisions } from "./materialize.mts";
import { inventory } from "./overlay.mts";
import { localKit, type LocalKit, type Store } from "./update-store.mts";
import { binaries, binaryFile, commands, libraries, runtime } from "./components.mts";

function copyTree(from: string, to: string, hashes?: Record<string, string>, prefix = "") {
  verify(lstatSync(from).isDirectory() && !existsSync(to), "dossier local inattendu");
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    verify(!entry.isSymbolicLink() && (entry.isFile() || entry.isDirectory()), "lien dans le kit");
    const file = join(from, entry.name);
    const target = join(to, entry.name);
    const name = prefix + entry.name;
    if (entry.isDirectory()) copyTree(file, target, hashes, name + "/");
    else {
      cloneFile(file, target);
      if (hashes) hashes[name] = fileHash(target);
    }
  }
}
export function installKit(store: Store, directory: string, sources: string, scratch: string) {
  const stage = join(scratch, "maintenance");
  checkPath(store.root, stage);
  checkPath(store.root, store.kit);
  verify(!existsSync(stage) && !existsSync(store.kit), "kit deja installe");
  mkdirSync(stage);
  const hashes: Record<string, string> = {};
  function copy(rel: string, file: string) {
    const target = join(stage, rel);
    checkPath(directory, file);
    cloneFile(file, target);
    hashes[rel] = fileHash(target);
  }
  for (const name of runtime) copy(name, join(directory, "src", name));
  for (const name of commands) copy(name, join(directory, name));
  for (const name of Object.keys(binaries) as (keyof typeof binaries)[])
    copy(name, binaryFile(directory, name));
  for (const lib of libraries) {
    const name = "node_modules/" + lib;
    checkPath(directory, join(directory, name));
    copyTree(join(directory, name), join(stage, name), hashes, name + "/");
  }
  for (const name of [
    "@pnpm/exe.win32-x64/LICENSE",
    "@pnpm/exe.win32-x64/THIRD-PARTY-NOTICES.md",
  ]) {
    copy("notices/" + name, join(directory, "node_modules", name));
  }
  const inputs: Record<string, string> = {};
  for (const key of revisions) {
    const { info } = readChanges(join(directory, "changes"), key);
    const src = join(sources, key);
    checkPath(sources, src);
    inventory(src, info.manifest);
    copyTree(src, join(stage, key));
    inventory(join(stage, key), info.manifest);
    inputs[key] = info.manifest;
  }
  const kit: LocalKit = { schema: 1, origin: inputs.base, preview: inputs.compatibilite, hashes };
  save(join(stage, "integrite.json"), kit);
  localKit({ ...store, kit: stage }, true);
  verify(
    !existsSync(store.kit) && realpathSync(stage).toLowerCase() === resolve(stage).toLowerCase(),
    "dossier du kit inattendu",
  );
  renameSync(stage, store.kit);
  localKit(store, true);
}
