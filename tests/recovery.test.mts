import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import childProcess from "node:child_process";
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import {
  chmodSync,
  existsSync,
  linkSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  renameSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, toNamespacedPath } from "node:path";
import {
  asars,
  createWork,
  digest,
  executable,
  inspect,
  json,
  nativeSignature,
  recycleWork,
  switchMode,
  prefFiles,
} from "../src/switch.mts";
import { baseline } from "../src/overlay.mts";
import { awaitHandoff, checkRestart, finishInstall } from "../src/update.mts";
import { preparePreferences } from "../src/preset.mts";
import {
  applyEdition,
  localKit,
  locked,
  remember,
  recordChoice,
  respectOfficial,
  recoverSwitch,
  recycleOperation,
  recycleStage,
  stageNames,
  operationLayout,
  installationComplete,
  type RecordData,
} from "../src/update-store.mts";
import { home, fixture, put } from "./sandbox.mts";

test("cleans owned builds with long paths and pnpm links without following them", () => {
  const store = fixture("cleanup");
  const sibling = stageNames(store);
  const { dir, name } = stageNames(store);
  const files = join(dir, "src", "node_modules", ".pnpm", "long".repeat(34), "deep".repeat(34));
  const witness = join(store.layout.home, "Documents", "keep.txt");
  const pack = join(dir, "src", ".git", "objects", "pack", "test.pack");
  put(witness, "protected");
  put(pack, "read-only");
  chmodSync(pack, 0o444);
  chmodSync(witness, 0o444);
  const mode = lstatSync(witness).mode;
  put(join(sibling.dir, "keep.txt"), "active");
  put(join(files, "part.mts"), "temporary");
  linkSync(witness, join(files, "shared.txt"));
  symlinkSync(dirname(witness), join(files, "linked"), "junction");
  symlinkSync(dir, join(files, "cycle"), "junction");
  recycleStage(store, name);
  assert.equal(existsSync(dir), false);
  assert.equal(readFileSync(witness, "utf8"), "protected");
  assert.equal(lstatSync(witness).mode, mode);
  assert.equal(readFileSync(join(sibling.dir, "keep.txt"), "utf8"), "active");
  recycleStage(store, sibling.name);
  const installer = createWork(store.layout, true);
  put(join(installer.dir, "npm", "cache"), "partial");
  assert.throws(() => recycleStage(store, installer.name));
  recycleWork(store.root, installer.dir);
  assert.equal(existsSync(installer.dir), false);
});

test("removes the private pnpm project link and rejects links to different projects", () => {
  const store = fixture("project-link");
  const { dir, name } = stageNames(store);
  const projects = join(dir, "compilation", "AppData", "Local", "pnpm", "store", "v11", "projects");
  const project = join(dir, "src");
  const unrelated = join(store.layout.home, "Documents");
  put(join(project, "owned"), "temporary");
  put(join(unrelated, "witness"), "preserve");
  mkdirSync(projects, { recursive: true });
  const link = join(projects, "a".repeat(32));
  symlinkSync(unrelated, link, "junction");
  assert.throws(() => recycleStage(store, name), /lien de travail/);
  unlinkSync(link);
  symlinkSync(project, link, "junction");
  recycleStage(store, name);
  assert.equal(existsSync(dir), false);
  assert.equal(readFileSync(join(unrelated, "witness"), "utf8"), "preserve");
});

test("rechecks a busy pnpm entry and its directory before retrying cleanup", (t) => {
  for (const replaceDirectory of [true, false]) {
    const store = fixture("busy-" + replaceDirectory);
    const { dir, name } = stageNames(store);
    const folder = join(dir, "src", "node_modules", "package");
    const file = join(folder, "file.txt");
    const outside = join(store.layout.home, "other");
    put(file, "temporary");
    put(join(outside, "file.txt"), "preserve");
    const unlink = fs.unlinkSync;
    let replaced = false;
    const hook = t.mock.method(fs, "unlinkSync", (path: fs.PathLike) => {
      if (!replaced && path === toNamespacedPath(file)) {
        replaced = true;
        if (replaceDirectory) {
          renameSync(folder, folder + "-saved");
          symlinkSync(outside, folder, "junction");
        } else {
          renameSync(file, file + "-saved");
          put(file, "changed");
        }
        throw Object.assign(new Error("busy"), { code: "EBUSY" });
      }
      unlink(path);
    });
    syncBuiltinESMExports();
    try {
      assert.throws(() => recycleStage(store, name), /travail/);
    } finally {
      hook.mock.restore();
      syncBuiltinESMExports();
    }
    assert.ok(replaced);
    assert.equal(readFileSync(file, "utf8"), replaceDirectory ? "preserve" : "changed");
    assert.equal(readFileSync(join(outside, "file.txt"), "utf8"), "preserve");
    assert.ok(existsSync(join(dir, "proprietaire.json")));
  }
});

test("refuses unowned, renamed, forged and redirected work before removing any files", () => {
  const store = fixture("ownership");
  const { dir, name } = stageNames(store);
  const other = fixture("other");
  const marker = join(dir, "proprietaire.json");
  const witness = join(dir, "first.txt");
  put(witness, "untouched");
  const forged = "0123456789abcd";
  const fake = join(dirname(dir), forged, "proprietaire.json");
  put(fake, JSON.stringify({ name: forged, pid: process.pid }));
  assert.throws(() => recycleStage(store, forged));
  assert.ok(existsSync(fake));
  assert.throws(() => recycleStage(store, "../" + name));
  assert.throws(() => recycleWork(other.root, dir));
  assert.throws(() => createWork({ ...store.layout, vault: other.layout.vault }));
  const original = readFileSync(marker);
  writeFileSync(marker, JSON.stringify({ name, pid: -1 }));
  assert.throws(() => recycleStage(store, name));
  writeFileSync(marker, original);
  const redirection = join(dir, "deep", "outside");
  mkdirSync(dirname(redirection));
  symlinkSync(other.root, redirection, "junction");
  assert.throws(() => recycleStage(store, name));
  assert.ok(existsSync(other.root));
  unlinkSync(redirection);
  for (const path of [dir, dirname(dir), store.root]) {
    const saved = path + "-saved";
    renameSync(path, saved);
    symlinkSync(saved, path, "junction");
    assert.throws(() => recycleStage(store, name));
    unlinkSync(path);
    renameSync(saved, path);
  }
  renameSync(dir, dir + "-saved");
  put(marker, original.toString());
  assert.throws(() => recycleStage(store, name));
  assert.equal(readFileSync(join(dir + "-saved", "first.txt"), "utf8"), "untouched");
});

test("verifies previous maintenance manifests without requiring a recycling binary on new kits", () => {
  for (const legacy of [false, true]) {
    const store = fixture("manifest-" + legacy);
    const hashes: Record<string, string> = {};
    for (const file of [
      "update.mts",
      "update-bridge.cts",
      "update-store.mts",
      "node.exe",
      "pnpm.exe",
      ...(legacy ? ["trash.exe"] : []),
    ]) {
      put(join(store.kit, file), "fixture");
      hashes[file] = digest("fixture");
    }
    put(
      join(store.kit, "integrite.json"),
      JSON.stringify({ schema: 1, origin: digest("kit"), hashes }),
    );
    assert.deepEqual(localKit(store, true).hashes, hashes);
    if (legacy) {
      writeFileSync(join(store.kit, "trash.exe"), "changed");
      assert.throws(() => localKit(store, true));
    }
  }
});

function installedEdition(label: string) {
  const store = fixture(label);
  const { layout } = store;
  const resources = join(layout.program, "resources");
  put(join(layout.program, executable), "signed fixture");
  for (const name of asars) {
    put(join(resources, name), name + "0");
    mkdirSync(join(resources, name + ".unpacked"));
    put(join(layout.vault, "original", "resources", name), name + "0");
    put(join(layout.vault, "custom", "resources", name), name + "1");
  }
  for (const file of prefFiles) {
    put(join(layout.preferences, file), '{"personal":true}');
    put(join(layout.vault, "original", file), "{}");
    put(
      join(layout.vault, "custom", file),
      file === "settings.json" ? '{"defaultAppearance":"dark"}' : "{}",
    );
  }
  const version = "0.1.18";
  const record: RecordData = {
    schema: 1,
    commit: baseline,
    files: 1,
    origin: digest("fixture"),
    overlap: 0,
    adopted: 0,
    tested: true,
    release: { version, digest: digest("fixture"), size: 1, highlights: [] },
    signature: {
      ...nativeSignature(layout.home, layout.program),
      original: asars.map((f) => digest(f + "0")),
      custom: asars.map((f) => digest(f + "1")),
    },
  };
  return { store, layout, version, record };
}

function subChatEdition(label: string) {
  const { layout, record } = installedEdition("sub-chat-" + label);
  const relativePath = join(".codex", "skills", "sub-chat");
  const folder = join(layout.home, relativePath);
  const templates = join(layout.vault, "custom", relativePath);
  const instructions = "SKILL.md";
  const policy = join("agents", "openai.yaml");
  for (const name of asars) writeFileSync(join(layout.program, "resources", name), name + "1");
  for (const directory of [folder, templates]) {
    put(join(directory, instructions), "initial instructions");
    put(join(directory, policy), "initial policy");
  }
  const switchTo = (mode: "original" | "custom") => {
    switchMode(layout, mode, false, { signature: record.signature, quiet: true });
    assert.equal(inspect(layout, record.signature), mode);
  };
  return {
    layout,
    switchTo,
    instructions: join(folder, instructions),
    policy: join(folder, policy),
  };
}

test("keeps a different sub-chat installed between the official and custom editions intact", () => {
  const { switchTo, instructions, policy } = subChatEdition("manual");
  switchTo("original");
  assert.equal(existsSync(instructions), false);
  assert.equal(existsSync(policy), false);
  put(instructions, "manual installation");
  switchTo("custom");
  assert.equal(readFileSync(instructions, "utf8"), "manual installation");
  assert.equal(existsSync(policy), false);
});

test("keeps both sub-chat files when switching away from edited instructions", () => {
  const { switchTo, instructions, policy } = subChatEdition("instructions");
  writeFileSync(instructions, "edited instructions");
  switchTo("original");
  assert.equal(readFileSync(instructions, "utf8"), "edited instructions");
  assert.equal(readFileSync(policy, "utf8"), "initial policy");
});

test("preserves an edited sub-chat policy without blocking another provider's round trip", () => {
  const { layout, switchTo, instructions, policy } = subChatEdition("policy");
  const other = join(".claude", "skills", "sub-chat", "SKILL.md");
  put(join(layout.home, other), "other instructions");
  put(join(layout.vault, "custom", other), "other instructions");
  writeFileSync(policy, "edited policy");
  switchTo("original");
  assert.equal(readFileSync(instructions, "utf8"), "initial instructions");
  assert.equal(readFileSync(policy, "utf8"), "edited policy");
  assert.equal(existsSync(join(layout.home, other)), false);
  switchTo("custom");
  assert.equal(readFileSync(instructions, "utf8"), "initial instructions");
  assert.equal(readFileSync(policy, "utf8"), "edited policy");
  assert.equal(readFileSync(join(layout.home, other), "utf8"), "other instructions");
});

test("cleans only verified duplicate archives after a committed switch and protects user backups", () => {
  for (const resourcesOnly of [true, false]) {
    const { store, layout, version, record } = installedEdition("committed-" + resourcesOnly);
    let id = "";
    applyEdition(store, record, "custom", resourcesOnly, false, (next) => {
      id = next;
    });
    const folder = operationLayout(layout, id);
    const mark = join(store.root, "reprise.json");
    const first = join(folder, "avant", "0");
    put(mark, JSON.stringify({ version, active: true, id }));
    assert.throws(() => recycleOperation(store, layout, id));
    assert.ok(existsSync(first));
    writeFileSync(mark, JSON.stringify({ version, active: false }));
    const receipt = join(folder, "termine.json");
    const completed = readFileSync(receipt);
    writeFileSync(receipt, '{"mode":"custom",');
    assert.throws(() => recycleOperation(store, layout, id));
    assert.ok(existsSync(first));
    writeFileSync(receipt, completed);
    const permanent = join(layout.vault, "original", "resources", asars[1]);
    writeFileSync(permanent, "invalid");
    assert.throws(() => recycleOperation(store, layout, id));
    assert.ok(existsSync(first));
    writeFileSync(permanent, asars[1] + "0");
    recycleOperation(store, layout, id);
    assert.equal(existsSync(first), false);
    assert.equal(existsSync(folder), !resourcesOnly);
    if (!resourcesOnly) {
      assert.equal(readFileSync(join(folder, "avant", "2"), "utf8"), '{"personal":true}');
    }
    assert.equal(readFileSync(permanent, "utf8"), asars[1] + "0");
    assert.equal(inspect(layout, record.signature), "custom");
    assert.throws(() => recycleOperation(store, layout, id));
  }
});
test("does not delete an archive replaced during verification of the next duplicate", (t) => {
  const { store, layout, version, record } = installedEdition("duplicate-replaced");
  let id = "";
  applyEdition(store, record, "custom", true, false, (next) => {
    id = next;
  });
  put(join(store.root, "reprise.json"), JSON.stringify({ version, active: false }));
  const first = join(operationLayout(layout, id), "avant", "0");
  const other = join(layout.vault, "original", "resources", asars[1]);
  const read = fs.readFileSync;
  let replaced = false;
  const hook = t.mock.method(fs, "readFileSync", (...args: Parameters<typeof fs.readFileSync>) => {
    if (!replaced && args[0] === other) {
      replaced = true;
      writeFileSync(first, "later content");
    }
    return read(...args);
  });
  syncBuiltinESMExports();
  try {
    assert.throws(() => recycleOperation(store, layout, id), /copie de restauration/);
  } finally {
    hook.mock.restore();
    syncBuiltinESMExports();
  }
  assert.ok(replaced);
  assert.equal(readFileSync(first, "utf8"), "later content");
});

test("revalidates the prepared edition under the activation lock before handing off", async () => {
  const { store, layout, version, record } = installedEdition("handoff");
  const source = join(layout.vault, "sources");
  const path = "apps/web/src/demo.ts";
  const inventory = JSON.stringify({
    format: 1,
    commit: record.commit,
    version,
    files: [{ path, original: null, personal: digest("valid") }],
  });
  record.origin = digest(inventory);
  put(join(source, "manifest.json"), inventory);
  put(join(source, "personal", path), "valid");
  const manifest = join(layout.vault, "edition.json");
  put(manifest, JSON.stringify(record));
  let attempts = 0;
  const start = () =>
    finishInstall(store, record, async () => {
      attempts++;
      throw new Error("installer reached");
    });
  await assert.rejects(start(), /installer reached/);
  writeFileSync(manifest, JSON.stringify({ ...record, overlap: 2 }));
  await assert.rejects(start(), /edition preparee modifiee/);
  writeFileSync(manifest, JSON.stringify(record));
  writeFileSync(join(layout.vault, "custom", "resources", asars[0]), "changed");
  await assert.rejects(start(), /installation modifiee/);
  put(join(store.root, "reprise.json"), JSON.stringify({ active: true, version: "unknown" }));
  await assert.rejects(start(), /reprise invalide/);
  assert.equal(attempts, 1);
});

test("never launches an installer without an explicit request and a closed parent", async () => {
  const go = join(home, "handoff.go");
  assert.equal(await awaitHandoff(go, 101, () => false), false);
  put(go, "install\n");
  assert.equal(await awaitHandoff(go, 101, () => true, 0), false);
  assert.equal(await awaitHandoff(go, 101, () => false), true);
  const bad = join(home, "other.go");
  put(bad, "other\n");
  assert.equal(await awaitHandoff(bad, 102, () => false), false);
});
test("remembers a deliberate choice of the official UI only for the matching release", () => {
  const store = fixture("choice");
  assert.equal(installationComplete(store), false);
  recordChoice(store, "0.1.18", "original");
  assert.equal(respectOfficial(store, "0.1.18"), true);
  assert.equal(respectOfficial(store, "0.1.19"), false);
  recordChoice(store, "0.1.18", "custom");
  assert.equal(respectOfficial(store, "0.1.18"), false);
});
test("prevents concurrent switches and releases the lock after a failure", async () => {
  const store = fixture("exclusive");
  const acquired = async () => locked(store, "activation", async () => true, 0);
  await locked(store, "activation", async () => {
    await assert.rejects(acquired, /autre preparation/);
  });
  await assert.rejects(
    () =>
      locked(store, "activation", async () => {
        throw Error("cancel");
      }),
    /cancel/,
  );
  assert.equal(await acquired(), true);
});
test("restores both archives and user choices at each possible interruption point", () => {
  for (let cut = 0; cut <= 7; cut++) {
    const store = fixture("switch-" + cut);
    const layout = store.layout,
      id = randomUUID();
    const history = operationLayout(layout, id);
    const resources = join(layout.program, "resources");
    put(join(layout.program, executable), "signed fixture");
    for (const name of asars) mkdirSync(join(resources, name + ".unpacked"), { recursive: true });
    const record: RecordData = {
      schema: 1,
      commit: baseline,
      files: 1,
      origin: digest("manifest"),
      overlap: 0,
      adopted: 0,
      tested: true,
      release: { version: "0.1.18", digest: digest("installer"), size: 1, highlights: [] },
      signature: {
        ...nativeSignature(layout.home, layout.program),
        original: asars.map((f) => digest(f + "0")),
        custom: asars.map((f) => digest(f + "1")),
      },
    };
    const targets = [
      ...asars.map((f) => join(resources, f)),
      join(layout.preferences, "settings.json"),
      join(layout.preferences, "themes", "claude-code.json"),
    ];
    const changes = targets.map((file, i) => {
      const prev = i < 2 ? asars[i] + "0" : i === 2 ? "existing" : null;
      const next = i < 2 ? asars[i] + "1" : "replacement";
      if (prev) put(cut > 2 * i ? join(history, "avant", String(i)) : file, prev);
      if (cut >= Math.min(2 * i + 2, 7)) put(file, next);
      return {
        file: relative(layout.home, file),
        before: prev ? digest(prev) : null,
        after: digest(next),
      };
    });
    put(
      join(history, "operations.json"),
      JSON.stringify({ schema: 1, from: "original", mode: "custom", changes }),
    );
    if (cut === 0 || cut === 7) put(join(history, "termine.json"), '{"mode":"custom",');
    recoverSwitch(store, record, id);
    recoverSwitch(store, record, id);
    assert.equal(inspect(layout, record.signature), "original");
    assert.equal(readFileSync(targets[2], "utf8"), "existing");
    assert.equal(existsSync(targets[3]), false);
  }
});

test("preserves a concurrent preference edit and rolls back both archives", () => {
  const { layout } = fixture("personal-edit");
  const resources = join(layout.program, "resources");
  put(join(layout.program, executable), "signed fixture");
  for (const name of asars) {
    put(join(resources, name), name + "0");
    mkdirSync(join(resources, name + ".unpacked"), { recursive: true });
    put(join(layout.vault, "original", "resources", name), name + "0");
    put(join(layout.vault, "custom", "resources", name), name + "1");
  }
  for (const file of prefFiles) {
    put(join(layout.preferences, file), "{}");
    put(join(layout.vault, "original", file), "{}");
    put(
      join(layout.vault, "custom", file),
      file === "settings.json" ? '{"defaultAppearance":"dark"}' : "{}",
    );
  }
  const signature = {
    ...nativeSignature(layout.home, layout.program),
    original: asars.map((f) => digest(f + "0")),
    custom: asars.map((f) => digest(f + "1")),
  };
  const path = join(layout.preferences, "settings.json");
  const userEdit = '{"customSetting":true}';
  assert.throws(
    () =>
      switchMode(layout, "custom", false, { signature, quiet: true }, () =>
        writeFileSync(path, userEdit),
      ),
    /un fichier a change/,
  );
  assert.equal(readFileSync(path, "utf8"), userEdit);
  assert.equal(inspect(layout, signature), "original");
});

test("refuses a concurrent destination created immediately before the Windows move", (t) => {
  const { store, layout, record } = installedEdition("move-race");
  const target = join(layout.preferences, "settings.json");
  const edited = '{"other":true}';
  const run = childProcess.execFileSync;
  let inserted = false;
  let id = "";
  const hook = t.mock.method(childProcess, "execFileSync", (...args: Parameters<typeof run>) => {
    if (!inserted && args[2]?.env?.ATELIER_TO === target) {
      put(target, edited);
      inserted = true;
    }
    return run(...args);
  });
  syncBuiltinESMExports();
  try {
    assert.throws(
      () =>
        switchMode(
          layout,
          "custom",
          false,
          { signature: record.signature, quiet: true },
          (next) => {
            id = next;
          },
        ),
      /restauration manuelle requise/,
    );
  } finally {
    hook.mock.restore();
    syncBuiltinESMExports();
  }
  assert.ok(inserted);
  recoverSwitch(store, record, id);
  assert.equal(readFileSync(target, "utf8"), edited);
  assert.equal(inspect(layout, record.signature), "original");
});

test("repeated recovery preserves concurrent deletions and edits matching an unpublished file", () => {
  for (const deleted of [true, false]) {
    const { store, layout, record } = installedEdition("unpublished-" + deleted);
    const path = join(layout.preferences, "settings.json");
    let id = "";
    let staged = "";
    assert.throws(
      () =>
        switchMode(
          layout,
          "custom",
          false,
          { signature: record.signature, quiet: true },
          (next) => {
            id = next;
            const history = operationLayout(layout, next);
            const { changes } = JSON.parse(readFileSync(join(history, "operations.json"), "utf8"));
            const index = changes.findIndex(
              (c: { file: string }) => c.file === relative(layout.home, path),
            );
            staged = readFileSync(join(history, "stage", String(index)), "utf8");
            if (deleted) unlinkSync(path);
            else writeFileSync(path, staged);
            throw new Error("interrupted");
          },
        ),
      /interrupted/,
    );
    recoverSwitch(store, record, id);
    recoverSwitch(store, record, id);
    assert.equal(inspect(layout, record.signature), "original");
    if (deleted) assert.equal(existsSync(path), false);
    else assert.equal(readFileSync(path, "utf8"), staged);
  }
});

function initialPreferences(name: string, duration?: number) {
  const store = fixture(name);
  const { layout } = store;
  const source = join(store.kit, "base", "personal", "melvyn");
  put(join(layout.preferences, "environment-id"), "demo-atelier");
  const preferences = join(layout.preferences, "settings.json");
  put(preferences, '{"defaultTheme":"previous"}');
  const theme = join("themes", "claude-code.json");
  put(join(layout.preferences, theme), '{"name":"previous"}');
  put(join(source, "settings", "client-settings.json"), '{"panelAnimationDurationMs":200}');
  if (duration !== undefined) {
    put(
      join(layout.preferences, "client-settings.json"),
      JSON.stringify({ panelAnimationDurationMs: duration, unrelated: true }),
    );
  }
  put(join(source, "settings", "settings.json"), '{"defaultTheme":"atelier","favorites":[]}');
  put(
    join(source, theme),
    '{"name":"Atelier","appearance":"dark","variants":{"light":{}},"colors":{"accent":"blue"},"accent":"blue"}',
  );
  for (const name of ["windows", "navigation", "inspector"]) {
    put(join(source, "themes", name + ".css"), "body{}");
  }
  put(
    join(source, "skills", "sub-chat", "SKILL.md"),
    "- t3_project_list t3_thread_launch t3_thread_list t3_thread_send t3_thread_read t3_thread_wait",
  );
  preparePreferences(store, stageNames(store).dir);
  return { store, layout, preferences, theme };
}

test("snapshots zero and positive panel durations without overwriting existing preferences", () => {
  for (const duration of [0, 200, 320]) {
    const { layout } = initialPreferences("motion-" + duration, duration);
    const client = "client-settings.json";
    assert.deepEqual(json(join(layout.vault, "original", client)), {
      panelAnimationDurationMs: duration,
    });
    assert.deepEqual(json(join(layout.vault, "custom", client)), {
      panelAnimationDurationMs: duration || 200,
      sendShortcut: "enter",
      showSkillsInSlashMenu: true,
      threadDetailsItems: {},
    });
    assert.deepEqual(json(join(layout.preferences, client)), {
      panelAnimationDurationMs: duration,
      unrelated: true,
    });
  }
});

test("replays the initial settings snapshot and refuses missing or altered templates", () => {
  const { store, layout, preferences, theme } = initialPreferences("edition 'A & B' ($demo)");
  const client = "client-settings.json";
  assert.deepEqual(json(join(layout.vault, "original", client)), {});
  assert.equal(json(join(layout.vault, "custom", client)).panelAnimationDurationMs, 200);
  assert.ok(!existsSync(join(layout.preferences, client)));
  const marker = join(layout.vault, "reglages.json");
  const pending = join(layout.vault, "reglages-en-attente");
  const custom = join(layout.vault, "custom", "settings.json");
  renameSync(marker, join(pending, "reglages.json"));
  renameSync(custom, join(pending, "custom", "settings.json"));
  writeFileSync(preferences, '{"defaultTheme":"later"}');
  preparePreferences(store, stageNames(store).dir);
  const backup = join(layout.vault, "original", "settings.json");
  assert.equal(JSON.parse(readFileSync(backup, "utf8")).defaultTheme, "previous");
  assert.equal(JSON.parse(readFileSync(preferences, "utf8")).defaultTheme, "later");
  put(join(store.root, "installation.json"), JSON.stringify({ schema: 1, version: "0.1.18" }));
  assert.equal(installationComplete(store), true);
  const original = join(layout.vault, "original", theme);
  renameSync(original, original + ".saved");
  assert.throws(() => installationComplete(store), /sauvegarde de preferences modifiee/);
  renameSync(original + ".saved", original);
  writeFileSync(custom, "{}");
  assert.throws(
    () => preparePreferences(store, stageNames(store).dir),
    /sauvegarde de preferences modifiee/,
  );
});

test("accepts existing preference inventories without requiring a new setup", () => {
  const { store, layout, version } = installedEdition("legacy-preferences");
  put(join(store.root, "installation.json"), JSON.stringify({ schema: 1, version }));
  assert.equal(installationComplete(store), true);
  put(join(layout.vault, "reglages.json"), JSON.stringify({ schema: 1 }));
  preparePreferences(store, stageNames(store).dir);
  assert.equal(installationComplete(store), true);
});

test("rechecks the version and the user's preference after waiting for the app to close", () => {
  const store = fixture("restart");
  const check = (v = "0.1.18") => checkRestart(store, "0.1.18", v, "0.1.19");
  assert.doesNotThrow(check);
  assert.throws(() => check("0.1.20"), /version modifiee/);
  recordChoice(store, "0.1.19", "original");
  assert.throws(() => check(), /choix personnel/);
  recordChoice(store, "0.1.19", "custom");
  remember(store, "original", "0.1.18");
  assert.throws(() => check(), /choix personnel/);
  remember(store, "custom", "0.1.18");
  assert.doesNotThrow(check);
});
