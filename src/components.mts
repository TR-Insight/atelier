import { join } from "node:path";
import { checkPath, fileHash, verify } from "./switch.mts";

export const runtime = [
  "switch.mts",
  "overlay.mts",
  "win-release.mts",
  "pack.mts",
  "build-client.mts",
  "prepare-update.mts",
  "update-store.mts",
  "update.mts",
  "update-bridge.cts",
];
export const commands = ["Atelier.cmd", "Changer-T3.cmd"];
export const libraries = [
  "@electron/asar",
  "glob",
  "minimatch",
  "@isaacs/nonrecursive-glob-match",
  "brace-expansion",
  "balanced-match",
  "minipass",
  "path-scurry",
  "lru-cache",
];
export const binaries = {
  "node.exe": [
    "node-win-x64/bin/node.exe",
    "b1ace379282a421fdd144e7b4b6870bec23daba268f8919e3405b307d7c5500e",
  ],
  "pnpm.exe": [
    "@pnpm/exe.win32-x64/pnpm.exe",
    "9db7da6248514fa3e2c76b96e07d28e5a4091c2feeb4bb6f68572e603334dd5d",
  ],
};
export function binaryFile(directory: string, name: keyof typeof binaries) {
  const [path, hash] = binaries[name];
  const file = join(directory, "node_modules", path);
  checkPath(directory, file);
  verify(fileHash(file) === hash, "outil npm different du paquet teste");
  return file;
}
