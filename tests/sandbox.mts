import assert from "node:assert/strict";
import { after } from "node:test";
import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  realpathSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { checkPath } from "../src/switch.mts";
import { getStore } from "../src/update-store.mts";

const parent = realpathSync(tmpdir());
export const home = mkdtempSync(join(parent, "atelier-tests-"));
const identity = lstatSync(home, { bigint: true });
export const runtime = resolve(import.meta.dirname, "..");
export function put(path: string, text: string) {
  checkPath(home, path);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text, { flag: "wx" });
}
export function fixture(name: string) {
  const root = join(home, name);
  const local = join(root, "AppData", "Local");
  mkdirSync(join(local, "T3Code-Melvyn"), { recursive: true });
  return getStore({
    home: root,
    program: join(local, "Programs", "t3code"),
    preferences: join(root, ".t3", "userdata"),
    roaming: join(root, "AppData", "Roaming", "demo"),
    vault: join(local, "T3Code-Melvyn", "windows-0.1.18"),
  });
}
after(() => {
  assert.equal(realpathSync(home), home);
  assert.equal(dirname(home), parent);
  assert.match(basename(home), /^atelier-tests-[\w-]{6}$/);
  const current = lstatSync(home, { bigint: true });
  assert.equal(current.dev, identity.dev);
  assert.equal(current.ino, identity.ino);
  function clean(dir: string) {
    assert.equal(realpathSync.native(dir), dir);
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      assert.equal(dirname(path), dir);
      if (entry.isDirectory() && !entry.isSymbolicLink()) clean(path);
      else unlinkSync(path);
    }
    rmdirSync(dir);
  }
  clean(home);
});
