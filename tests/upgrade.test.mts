import assert from "node:assert/strict";
import childProcess from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { dirname, join } from "node:path";
import { test, type TestContext } from "node:test";
import { binaries, commands, runtime as modules } from "../src/components.mts";
import { baseline, trialRevision } from "../src/overlay.mts";
import { customTheme } from "../src/preset.mts";
import {
  asars,
  digest,
  executable,
  fileHash,
  json,
  merged,
  nativeSignature,
  prefFiles,
  preferenceStage,
  save,
  templateSnapshot,
  theme,
  verifyTemplates,
  type Mode,
  type Settings,
} from "../src/switch.mts";
import {
  getStore,
  updateStatus,
  type LocalKit,
  type RecordData,
  type Store,
} from "../src/update-store.mts";
import {
  commitUpgrade,
  migrationState,
  requireAtelierOne,
  restoreUpgrade,
} from "../src/upgrade.mts";
import { fixture, put, runtime } from "./sandbox.mts";

const version = "0.1.18";
const client = "client-settings.json";
const oldItems = {
  machineLoad: true,
  context: true,
  usage: true,
  tasks: true,
  repositories: true,
  branch: false,
  workspace: false,
};
const newItems = { ...oldItems, branch: true, workspace: true };

type ClientFixture = {
  previous?: Settings;
  next?: Settings;
  template?: Settings;
  profile?: Settings;
  animation?: {
    previous?: unknown;
    next?: unknown;
    template?: unknown;
    profile?: unknown;
  };
};

test("recognizes the published 1.0 runtime and rejects unrelated upgrades", () => {
  const hashes = Object.fromEntries(
    [...modules, ...commands].map((name) => [
      name,
      fileHash(join(runtime, modules.includes(name) ? "src" : "", name)),
    ]),
  );
  hashes["switch.mts"] = "feb7e06aa401c242549fd7c72095b1966931fc63d5e17d404bb43465a860632f";
  hashes["pack.mts"] = "a2d3352353c4b9e003892c3dc8b942aaa63c1842e7a080fc7d1a608f4ba4ee1e";
  hashes["prepare-update.mts"] = "ccaa2135fe664ecc9f039da5d2a1a583a49479f6aadc180c87df25d10c8a6a71";
  for (const [name, [, hash]] of Object.entries(binaries)) hashes[name] = hash;
  const kit: LocalKit = {
    schema: 1,
    origin: "fcb73d911262f9d25c820f40ba1443ed10b278550f453d9039aab070233bf1ad",
    preview: "df0379f2e8e7a5ba6648c465a4c3dd15ea49f5f797f0c8d48eb19c71a4497401",
    hashes,
  };
  requireAtelierOne(kit, "1.1.0", version);
  assert.throws(() => requireAtelierOne(kit, "1.1.0", "0.1.19"));
  assert.throws(() => requireAtelierOne(kit, "2.0.0", version));
  for (const field of ["origin", "preview"]) {
    assert.throws(() =>
      requireAtelierOne({ ...kit, [field]: digest("unknown") }, "1.1.0", version),
    );
  }
  for (const name of ["switch.mts", "pack.mts", "prepare-update.mts", "update.mts", "Atelier.cmd", "node.exe", "pnpm.exe"]) {
    assert.throws(() =>
      requireAtelierOne(
        { ...kit, hashes: { ...hashes, [name]: digest("other") } },
        "1.1.0",
        version,
      ),
    );
  }
});

function sources(
  directory: string,
  commit: string,
  label: string,
  css: string,
  items?: Settings,
  panelAnimationDurationMs?: unknown,
) {
  const files = Object.entries({
    "apps/web/src/app.ts": label,
    ...(items
      ? {
          "melvyn/settings/client-settings.json": JSON.stringify({
            threadDetailsItems: items,
            panelAnimationDurationMs,
            language: "fr",
            confirmQuit: true,
          }),
        }
      : {}),
    "melvyn/themes/claude-code.json": JSON.stringify({
      name: "Atelier",
      appearance: "dark",
      variants: { light: {} },
      colors: { accent: "blue" },
      accent: "blue",
    }),
    "melvyn/themes/windows.css": ".main{color:" + css + "}",
    "melvyn/themes/navigation.css": " ",
    "melvyn/themes/inspector.css": " ",
  }).map(([path, value]) => {
    put(join(directory, "personal", path), value);
    return { path, original: null, personal: digest(value) };
  });
  const path = join(directory, "manifest.json");
  save(path, { format: 1, commit, version, files });
  return { origin: fileHash(path), files: files.length };
}

function edition(
  store: Store,
  label: string,
  css: string,
  items?: Settings,
  duration?: unknown,
) {
  const { layout, kit } = store;
  const base = sources(join(kit, "base"), baseline, label, css, items, duration);
  const preview = sources(join(kit, "compatibilite"), trialRevision, label, css, items, duration);
  const vault = sources(join(layout.vault, "sources"), baseline, label, css, items, duration);
  const hashes: Record<string, string> = {};
  for (const name of [
    "update.mts",
    "update-store.mts",
    "update-bridge.cts",
    "node.exe",
    "pnpm.exe",
  ]) {
    put(join(kit, name), name);
    hashes[name] = digest(name);
  }
  for (const name of ["switch.mts", "pack.mts", "prepare-update.mts"]) {
    const source = label === "one" ? "previous-" + name : readFileSync(join(runtime, "src", name), "utf8");
    put(join(kit, name), source);
    hashes[name] = digest(source);
  }
  save(join(kit, "integrite.json"), {
    schema: 1,
    origin: base.origin,
    preview: preview.origin,
    hashes,
  });
  function resources(mode: Mode) {
    return asars.map((name) => {
      const body = mode === "original" ? "official-" + name : label + "-" + name;
      put(join(layout.vault, mode, "resources", name), body);
      return digest(body);
    });
  }
  const record: RecordData = {
    schema: 1,
    tested: true,
    release: { version, digest: digest("release"), size: 32, highlights: [] },
    commit: baseline,
    ...vault,
    overlap: 0,
    adopted: 0,
    signature: {
      ...nativeSignature(layout.program, layout.program),
      original: resources("original"),
      custom: resources("custom"),
    },
  };
  save(join(layout.vault, "edition.json"), record);
  return record;
}

function installation(
  name: string,
  mode: Mode = "custom",
  modern = false,
  settings?: ClientFixture,
) {
  const store = fixture(name);
  const { layout } = store;
  put(join(layout.program, executable), "signed");
  for (const file of asars) {
    put(join(layout.program, "resources", file), (mode === "custom" ? "one-" : "official-") + file);
    put(join(layout.program, "resources", file + ".unpacked", "native.dat"), "native");
  }
  const prior = edition(
    store,
    "one",
    "red",
    settings && (settings.previous ?? oldItems),
    settings?.animation?.previous,
  );
  save(join(store.root, "installation.json"), { schema: 1, version });
  save(join(store.root, "preference.json"), { mode, version });
  save(join(store.root, "reprise.json"), { active: false, version });
  updateStatus(store, prior, "installed");
  put(join(layout.preferences, "environment-id"), "demo-atelier");
  const old = customTheme("demo-atelier", join(store.kit, "base", "personal", "melvyn"));
  save(join(layout.preferences, theme), mode === "custom" ? old : { local: "official" });
  save(join(layout.vault, "custom", theme), old);
  for (const file of prefFiles) {
    if (settings && file === client) {
      save(join(layout.vault, "original", client), { threadDetailsItems: { tasks: false } });
      save(join(layout.vault, "custom", client), {
        threadDetailsItems: settings.template ?? oldItems,
        panelAnimationDurationMs: settings.animation?.template,
        confirmQuit: false,
      });
      save(join(layout.preferences, client), {
        language: "en",
        confirmQuit: false,
        threadDetailsOrder: ["usage", "branch", "workspace"],
        threadDetailsItems: settings.profile ?? oldItems,
        panelAnimationDurationMs: settings.animation?.profile,
      });
      continue;
    }
    put(join(layout.preferences, file), "customized");
    for (const target of ["custom", "original"]) put(join(layout.vault, target, file), target);
  }
  save(join(layout.vault, "reglages.json"), { schema: 2, files: templateSnapshot(layout.vault) });
  put(join(store.root, "revisions", "previous", "archive"), "preserve");
  const home = join(store.root, "candidate");
  mkdirSync(home);
  const prepared = getStore({
    ...layout,
    home,
    vault: join(home, "AppData", "Local", "T3Code-Melvyn", "windows-" + version),
  });
  const next = edition(
    prepared,
    "two",
    modern ? "blue" : "red",
    settings && (settings.next ?? newItems),
    settings?.animation?.next,
  );
  return {
    store,
    prepared,
    prior,
    next,
    profile: join(layout.preferences, client),
    template: join(layout.vault, "custom", client),
    official: join(layout.vault, "original", client),
  };
}

function emptyPreferenceStage(store: Store) {
  const stage = join(store.layout.vault, preferenceStage);
  for (const mode of ["original", "custom"]) {
    mkdirSync(join(stage, mode, dirname(theme)), { recursive: true });
  }
  mkdirSync(join(stage, "custom", ".claude", "skills", "sub-chat"), { recursive: true });
  mkdirSync(join(stage, "custom", ".codex", "skills", "sub-chat", "agents"), {
    recursive: true,
  });
  return stage;
}

test("accepts empty setup directories only with a verified final preference inventory", () => {
  const { store, template } = installation("stage");
  const before = migrationState(store);
  const stage = emptyPreferenceStage(store);
  assert.deepEqual(migrationState(store), before);
  const marker = join(store.layout.vault, "reglages.json");
  const saved = marker + ".saved";
  renameSync(marker, saved);
  assert.throws(() => migrationState(store), /preferences interrompue/);
  save(marker, { schema: 1 });
  assert.throws(() => migrationState(store), /restauration/);
  renameSync(marker, marker + ".legacy");
  renameSync(saved, marker);
  assert.deepEqual(migrationState(store), before);
  put(join(stage, "reglages.json"), "pending");
  assert.throws(() => migrationState(store), /restauration/);
  renameSync(join(stage, "reglages.json"), saved);
  writeFileSync(template, "changed");
  assert.throws(() => migrationState(store), /preferences modifiee/);
});

test("rejects nested pending files, unknown folders and junctions in the setup residue", () => {
  const { store } = installation("stage-content");
  const stage = emptyPreferenceStage(store);
  const nested = join(stage, "custom", ".codex", "skills", "sub-chat", "agents");
  const file = join(nested, "openai.yaml");
  put(file, "preserve");
  assert.throws(() => migrationState(store), /restauration/);
  assert.equal(readFileSync(file, "utf8"), "preserve");
  renameSync(file, join(store.root, "saved.yaml"));
  mkdirSync(join(nested, "unknown"));
  assert.throws(() => migrationState(store), /restauration/);
  renameSync(nested, join(store.root, "saved-agents"));
  symlinkSync(join(stage, "original"), nested, "junction");
  assert.throws(() => migrationState(store), /restauration|lien inattendu/);
});

test("recovers a verified inventory moved into the journal despite empty setup directories", (t) => {
  const { store, prepared } = installation("stage-replay", "custom", false, {});
  const stage = emptyPreferenceStage(store);
  const marker = join(store.layout.vault, "reglages.json");
  const before = migrationState(store);
  interrupt(t, marker, false, () => {
    assert.throws(() => commitUpgrade(store, prepared, before), /reprise/);
  });
  assert.ok(!existsSync(marker));
  put(join(stage, "pending"), "preserve");
  assert.throws(() => restoreUpgrade(store, before.kit), /restauration/);
  assert.ok(!existsSync(marker));
  renameSync(join(stage, "pending"), join(store.root, "pending.saved"));
  restoreUpgrade(store, before.kit);
  assert.deepEqual(migrationState(store), before);
});

test("upgrades the active interface, preserving backups, settings, runtime and unchanged theme markers", () => {
  const { store, prepared, next } = installation("active");
  const before = migrationState(store);
  commitUpgrade(store, prepared, before);
  const current = migrationState(store);
  assert.deepEqual(current.record, next);
  assert.equal(current.mode, "custom");
  assert.deepEqual(current.kit.hashes, {
    ...before.kit.hashes,
    "switch.mts": fileHash(join(runtime, "src", "switch.mts")),
    "pack.mts": fileHash(join(runtime, "src", "pack.mts")),
    "prepare-update.mts": fileHash(join(runtime,"src","prepare-update.mts")),
  });
  for (const field of ["modele", "theme", "reglages", "machine", "choix", "installation"]) {
    assert.equal(current.hashes[field], before.hashes[field]);
  }
  for (const file of prefFiles)
    assert.equal(readFileSync(join(store.layout.preferences, file), "utf8"), "customized");
  const revisions = join(store.root, "revisions");
  assert.equal(readFileSync(join(revisions, "previous", "archive"), "utf8"), "preserve");
  const folder = join(
    revisions,
    readdirSync(revisions).find((dir) => dir.startsWith("atelier-"))!,
  );
  assert.equal(fileHash(join(folder, "avant", "serveur")), before.record.signature.custom[1]);
  assert.equal(fileHash(join(folder, "avant", "bascule")), before.kit.hashes["switch.mts"]);
  assert.equal(fileHash(join(folder, "avant", "assemblage")), before.kit.hashes["pack.mts"]);
  assert.equal(fileHash(join(folder,"avant","preparation")),before.kit.hashes["prepare-update.mts"]);
  assert.ok(existsSync(join(folder, "installe.json")));
  assert.ok(!existsSync(join(store.root, "migration-atelier.json")));
});

test("keeps the active official edition and refreshes only the saved custom templates", () => {
  const { store, prepared, next, template, official } = installation("official", "original", true, {
    animation: { profile: 0, next: 200 },
  });
  const original = fileHash(official);
  const before = migrationState(store);
  commitUpgrade(store, prepared, before);
  const current = migrationState(store);
  assert.equal(current.mode, "original");
  assert.equal(json(template).panelAnimationDurationMs, 200);
  assert.equal(json(official).panelAnimationDurationMs, undefined);
  assert.equal(current.hashes.client, before.hashes.client);
  assert.equal(fileHash(official), original);
  assert.deepEqual(json(template).threadDetailsItems, newItems);
  assert.deepEqual(current.record, next);
  assert.equal(current.hashes.theme, before.hashes.theme);
  assert.notEqual(current.hashes.modele, before.hashes.modele);
  assert.notEqual(current.hashes.reglages, before.hashes.reglages);
  verifyTemplates(store.layout.vault);
});

test("refreshes both copies of the defaults and leaves the legacy marker intact", () => {
  const { store, prepared, profile, template } = installation("legacy", "custom", true, {});
  const marker = join(store.layout.vault, "reglages.json");
  writeFileSync(marker, JSON.stringify({ schema: 1 }));
  const before = migrationState(store);
  commitUpgrade(store, prepared, before);
  const current = migrationState(store);
  assert.equal(current.hashes.theme, current.hashes.modele);
  assert.deepEqual(json(profile).threadDetailsItems, newItems);
  assert.deepEqual(json(template).threadDetailsItems, newItems);
  assert.notEqual(current.hashes.theme, before.hashes.theme);
  assert.equal(current.hashes.reglages, before.hashes.reglages);
});

test("migrates only default details, archiving both settings and both template fingerprints", () => {
  const { store, prepared, profile, template, official } = installation("details", "custom", true, {
    animation: { profile: 0, next: 200 },
  });
  const before = migrationState(store);
  const oldProfile = json(profile);
  const stage = emptyPreferenceStage(store);
  const oldTemplate = json(template);
  const original = fileHash(official);
  const files = templateSnapshot(store.layout.vault);
  commitUpgrade(store, prepared, before);
  const current = migrationState(store);
  assert.deepEqual(json(profile), {
    ...oldProfile,
    threadDetailsItems: newItems,
    panelAnimationDurationMs: 200,
  });
  assert.deepEqual(json(template), {
    ...oldTemplate,
    threadDetailsItems: newItems,
    panelAnimationDurationMs: 200,
  });
  assert.equal(fileHash(official), original);
  assert.equal(current.hashes.client, fileHash(profile));
  assert.ok(existsSync(join(stage, "custom", ".codex", "skills", "sub-chat", "agents")));
  assert.ok(existsSync(join(stage, "custom", "themes")));
  assert.ok(existsSync(join(stage, "original", "themes")));
  assert.equal(current.hashes.modeleClient, fileHash(template));
  assert.notEqual(current.hashes.modele, before.hashes.modele);
  assert.deepEqual(json(join(store.layout.vault, "reglages.json")).files, {
    ...files,
    [join("custom", theme)]: current.hashes.modele,
    [join("custom", client)]: current.hashes.modeleClient,
  });
  verifyTemplates(store.layout.vault);
  const revisions = join(store.root, "revisions");
  const folder = readdirSync(revisions).find((dir) => dir.startsWith("atelier-"))!;
  for (const slot of ["client", "modeleClient", "reglages"]) {
    assert.equal(fileHash(join(revisions, folder, "avant", slot)), before.hashes[slot]);
  }
});

test("refreshes the saved template alone when the user has shown only the branch", () => {
  const { store, prepared, profile, template } = installation("details-own", "custom", false, {
    profile: { ...oldItems, branch: true },
    animation: { profile: 325, next: 200 },
  });
  const before = migrationState(store);
  commitUpgrade(store, prepared, before);
  const current = migrationState(store);
  assert.equal(fileHash(profile), before.hashes.client);
  assert.deepEqual(json(template).threadDetailsItems, newItems);
  assert.equal(current.hashes.modele, before.hashes.modele);
  assert.notEqual(current.hashes.reglages, before.hashes.reglages);
  verifyTemplates(store.layout.vault);
});

test("respects extra detail keys and never creates a missing marker", () => {
  const { store, prepared, profile, template } = installation("details-extra", "custom", false, {
    profile: { ...oldItems, environment: false },
    animation: { profile: "0", next: 200 },
  });
  const marker = join(store.layout.vault, "reglages.json");
  renameSync(marker, marker + ".saved");
  const before = migrationState(store);
  commitUpgrade(store, prepared, before);
  assert.equal(fileHash(profile), before.hashes.client);
  assert.deepEqual(json(template).threadDetailsItems, newItems);
  assert.ok(!existsSync(marker));
});

for (const [name, settings] of Object.entries({
  template: {
    template: { ...oldItems, usage: false },
    animation: { next: 200, template: 125 },
  },
  previous: {
    previous: { ...oldItems, tasks: false },
    animation: { previous: 100, next: 200 },
  },
  next: {
    next: { ...newItems, context: false },
    animation: { next: 300 },
  },
})) {
  test("leaves all settings intact for an unexpected " + name + " preset", () => {
    const { store, prepared } = installation("details-" + name, "custom", false, settings);
    const before = migrationState(store);
    commitUpgrade(store, prepared, before);
    const current = migrationState(store);
    for (const slot of ["client", "modeleClient", "reglages"]) {
      assert.equal(current.hashes[slot], before.hashes[slot]);
    }
    verifyTemplates(store.layout.vault);
  });
}

test("refreshes animation independently of customized details and honors later edits", () => {
  const personal = { ...oldItems, usage: false };
  const { store, prepared, profile, template, official } = installation("panels", "custom", false, {
    template: personal,
    profile: personal,
    animation: { previous: 0, template: 0, next: 200 },
  });
  const oldProfile = json(profile);
  const oldTemplate = json(template);
  const oldOfficial = fileHash(official);
  commitUpgrade(store, prepared, migrationState(store));
  assert.deepEqual(json(profile), { ...oldProfile, panelAnimationDurationMs: 200 });
  assert.deepEqual(json(template), { ...oldTemplate, panelAnimationDurationMs: 200 });
  assert.equal(fileHash(official), oldOfficial);
  const edited = { ...json(profile), panelAnimationDurationMs: 280 };
  const returned = merged(client, edited, json(template), json(official));
  assert.equal(returned.panelAnimationDurationMs, 280);
  const active = merged(client, returned, json(official), json(template));
  assert.equal(active.panelAnimationDurationMs, 280);
  verifyTemplates(store.layout.vault);
});

test("never adopts an existing personal duration even when it matches the new preset", () => {
  const { store, prepared, profile, template, official } = installation("panels-own", "custom", false, {
    animation: { profile: 200, next: 200 },
  });
  const before = migrationState(store);
  commitUpgrade(store, prepared, before);
  assert.deepEqual(json(profile).threadDetailsItems, newItems);
  assert.equal(json(profile).panelAnimationDurationMs, 200);
  assert.equal(json(template).panelAnimationDurationMs, undefined);
  const returned = merged(client, json(profile), json(template), json(official));
  assert.equal(returned.panelAnimationDurationMs, 200);
  verifyTemplates(store.layout.vault);
});

test("rejects foreign maintenance modules even with a matching candidate inventory", () => {
  const { store, prepared } = installation("tools");
  const before = migrationState(store);
  const marker = join(prepared.kit, "integrite.json");
  const manifest = readFileSync(marker);
  for (const name of ["switch.mts", "pack.mts", "prepare-update.mts", "update.mts"]) {
    const target = join(prepared.kit, name);
    const original = readFileSync(target);
    const kit = json(marker) as LocalKit;
    writeFileSync(target, "unexpected");
    kit.hashes[name] = fileHash(target);
    writeFileSync(marker, JSON.stringify(kit));
    assert.throws(() => commitUpgrade(store, prepared, before), /incompatible/);
    assert.deepEqual(migrationState(store), before);
    writeFileSync(target, original);
    writeFileSync(marker, manifest);
  }
});

test("detects edits to either settings file between preparation and activation", () => {
  const { store, prepared, profile, template } = installation("details-race", "custom", false, {});
  const before = migrationState(store);
  const original = readFileSync(profile);
  writeFileSync(profile, JSON.stringify({ ...json(profile), language: "de" }));
  assert.throws(() => commitUpgrade(store, prepared, before), /pendant la preparation/);
  assert.equal(json(profile).language, "de");
  writeFileSync(profile, original);
  writeFileSync(template, JSON.stringify({ ...json(template), confirmQuit: true }));
  assert.throws(() => commitUpgrade(store, prepared, before), /preferences modifiee/);
  assert.equal(json(template).confirmQuit, true);
  assert.equal(fileHash(profile), before.hashes.client);
});

test("recovers an interrupted settings write without overwriting subsequent user edits", (t) => {
  const { store, prepared, profile } = installation("details-resume", "custom", false, {});
  const before = migrationState(store);
  const edited = { ...json(profile), language: "de" };
  interrupt(t, profile, false, () => {
    assert.throws(() => commitUpgrade(store, prepared, before), /reprise/);
  });
  assert.ok(!existsSync(profile));
  save(profile, edited);
  assert.throws(() => restoreUpgrade(store, before.kit), /reprise/);
  assert.deepEqual(json(profile), edited);
  renameSync(profile, profile + ".saved");
  restoreUpgrade(store, before.kit);
  assert.deepEqual(migrationState(store), before);
  verifyTemplates(store.layout.vault);
});

test("rejects extra files in the installed or prepared overlay", () => {
  const { store, prepared } = installation("extra");
  const before = migrationState(store);
  put(join(prepared.kit, "base", "unexpected.txt"), "preserve");
  assert.throws(() => commitUpgrade(store, prepared, before), /hors inventaire/);
  assert.deepEqual(migrationState(store), before);
  put(join(store.layout.vault, "sources", "unexpected.txt"), "preserve");
  assert.throws(() => migrationState(store), /hors inventaire/);
});

test("leaves a personal active theme intact when new styles arrive", () => {
  const { store, prepared } = installation("own", "custom", true);
  const own = join(store.layout.preferences, theme);
  writeFileSync(own, JSON.stringify({ personal: true }));
  const before = migrationState(store);
  commitUpgrade(store, prepared, before);
  assert.deepEqual(json(own), { personal: true });
  assert.notEqual(migrationState(store).hashes.modele, before.hashes.modele);
});

test("rejects pending restores, changed native signatures, unknown local versions and concurrent edits", () => {
  const { store, prepared } = installation("guards");
  const before = migrationState(store);
  const pending = join(store.root, "reprise.json");
  const original = readFileSync(pending);
  writeFileSync(pending, JSON.stringify({ active: true, version }));
  assert.throws(() => migrationState(store), /restauration/);
  writeFileSync(pending, original);
  const metadata = join(prepared.layout.vault, "edition.json");
  const content = readFileSync(metadata);
  const modified = JSON.parse(content.toString());
  modified.signature.exe = digest("foreign");
  writeFileSync(metadata, JSON.stringify(modified));
  assert.throws(() => commitUpgrade(store, prepared, before), /incompatible/);
  writeFileSync(metadata, content);
  const edited = join(store.layout.preferences, theme);
  writeFileSync(edited, JSON.stringify({ another: true }));
  assert.throws(() => commitUpgrade(store, prepared, before), /pendant la preparation/);
  assert.deepEqual(json(edited), { another: true });
  assert.deepEqual(migrationState(store).record, before.record);
  mkdirSync(join(store.root, "windows-0.1.19"));
  assert.throws(() => migrationState(store), /autre edition/);
});

function interrupt(t: TestContext, target: string, once: boolean, action: () => void) {
  const run = childProcess.execFileSync;
  let hits = 0;
  const hook = t.mock.method(childProcess, "execFileSync", (...args: Parameters<typeof run>) => {
    if (args[2]?.env?.ATELIER_TO === target && (hits++ === 0 || !once)) throw Error("interrupted");
    return run(...args);
  });
  syncBuiltinESMExports();
  try {
    action();
  } finally {
    hook.mock.restore();
    syncBuiltinESMExports();
  }
  assert.ok(hits > 0);
}

test("restores every component when the last manifest cannot be installed", (t) => {
  const { store, prepared } = installation("restore", "custom", true, {
    animation: { next: 200 },
  });
  const before = migrationState(store);
  interrupt(t, join(store.kit, "integrite.json"), true, () => {
    assert.throws(() => commitUpgrade(store, prepared, before), /deplacement/);
  });
  assert.deepEqual(migrationState(store), before);
  assert.ok(!existsSync(join(store.root, "migration-atelier.json")));
});

test("resumes a suspended restoration and never overwrites an intervening edit", (t) => {
  const { store, prepared } = installation("resume");
  const target = join(store.layout.program, "resources", "server.asar");
  const before = migrationState(store);
  interrupt(t, target, false, () => {
    assert.throws(() => commitUpgrade(store, prepared, before), /reprise/);
  });
  const pending = join(store.root, "migration-atelier.json");
  assert.ok(existsSync(pending));
  assert.ok(!existsSync(target));
  const binary = join(store.layout.program, executable);
  writeFileSync(binary, "changed version");
  assert.throws(() => restoreUpgrade(store, before.kit), /autre version/);
  assert.ok(!existsSync(target));
  writeFileSync(binary, "signed");
  const { id } = json(pending);
  assert.equal(typeof id, "string");
  const candidate = join(store.root, "revisions", "atelier-" + id, "suite", "serveur");
  renameSync(candidate, candidate + ".saved");
  assert.throws(() => restoreUpgrade(store, before.kit), /reprise/);
  assert.ok(!existsSync(target));
  assert.ok(existsSync(pending));
  renameSync(candidate + ".saved", candidate);
  put(target, "intervening");
  assert.throws(() => restoreUpgrade(store, before.kit), /reprise/);
  assert.equal(readFileSync(target, "utf8"), "intervening");
  assert.ok(existsSync(pending));
  renameSync(target, target + ".saved");
  restoreUpgrade(store, before.kit);
  assert.deepEqual(migrationState(store), before);
  assert.equal(readFileSync(target + ".saved", "utf8"), "intervening");
  assert.ok(!existsSync(pending));
});
