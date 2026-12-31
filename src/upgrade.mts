import { randomUUID } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { binaries, commands, runtime } from "./components.mts";
import { readChanges } from "./materialize.mts";
import { baseline, inventory, trialRevision } from "./overlay.mts";
import { prepareUpdate } from "./prepare-update.mts";
import { customTheme, readJson } from "./preset.mts";
import {
  asars,
  atelierPanelDuration,
  checkPath,
  cloneFile,
  defaultPanelDuration,
  digest,
  ensureClosed,
  executable,
  fileHash,
  inspect,
  json,
  moveVerified,
  preferenceStage,
  save,
  templateManifest,
  templateSnapshot,
  theme,
  verify,
  verifyShell,
  verifyTemplates,
  workRoot,
  type Mode,
  type Settings,
} from "./switch.mts";
import {
  getStore,
  installationComplete,
  localKit,
  locked,
  noticeFor,
  recordOf,
  recycleStage,
  stageNames,
  updateStatus,
  uuid,
  type LocalKit,
  type RecordData,
  type Store,
} from "./update-store.mts";
import { powershell, verifyPublisher, versionInfo } from "./win-release.mts";

const version = "0.1.18";
const client = "client-settings.json";
const revisedTools = [
  { file: "switch.mts", slot: "bascule" },
  { file: "pack.mts", slot: "assemblage" },
  { file: "prepare-update.mts", slot: "preparation" },
] as const;
const toolHashes = Object.fromEntries(
  revisedTools.map(({ file }) => [file, fileHash(join(import.meta.dirname, file))]),
);
const atelierOneItems = {
  machineLoad: true,
  context: true,
  usage: true,
  tasks: true,
  repositories: true,
  branch: false,
  workspace: false,
};
const atelierNextItems = { ...atelierOneItems, branch: true, workspace: true };
const sha = /^[a-f0-9]{64}$/;
const original = {
  origin: "fcb73d911262f9d25c820f40ba1443ed10b278550f453d9039aab070233bf1ad",
  preview: "df0379f2e8e7a5ba6648c465a4c3dd15ea49f5f797f0c8d48eb19c71a4497401",
  runtime: [
    "c5e09d1759ced33ee5206a2a61b9d38ceab713639872b9d29d181c77160b4046",
    "4c2688028e7b61a10bebc7a385aafa08439098cde646ff0fc36486fbe3466e26",
  ],
};

export function requireAtelierOne(kit: LocalKit, target: string, t3: string) {
  const files = [...runtime, ...commands].map((name) => [name, kit.hashes[name]]);
  verify(
    target === "1.1.0" &&
      t3 === version &&
      kit.schema === 1 &&
      kit.origin === original.origin &&
      kit.preview === original.preview &&
      original.runtime.includes(digest(JSON.stringify(files))) &&
      Object.entries(binaries).every(([name, [, hash]]) => kit.hashes[name] === hash),
    "migration reservee a Atelier 1 0 et T3 Code 0 1 18",
  );
}

function compatibleTools(previous: LocalKit, candidate: LocalKit) {
  return (
    revisedTools.every(({ file }) => sha.test(previous.hashes[file])) &&
    isDeepStrictEqual(candidate.hashes, { ...previous.hashes, ...toolHashes })
  );
}

function destinations(store: Store) {
  const {
    root,
    kit,
    layout: { vault, preferences, program },
  } = store;
  return {
    base: join(kit, "base"),
    compatibilite: join(kit, "compatibilite"),
    sources: join(vault, "sources"),
    modele: join(vault, "custom", theme),
    theme: join(preferences, theme),
    modeleClient: join(vault, "custom", client),
    client: join(preferences, client),
    reglages: join(vault, "reglages.json"),
    copieApp: join(vault, "custom", "resources", asars[0]),
    copieServeur: join(vault, "custom", "resources", asars[1]),
    app: join(program, "resources", asars[0]),
    serveur: join(program, "resources", asars[1]),
    edition: join(vault, "edition.json"),
    bascule: join(kit, "switch.mts"),
    assemblage: join(kit, "pack.mts"),
    preparation: join(kit, "prepare-update.mts"),
    integrite: join(kit, "integrite.json"),
    bilan: join(root, "etat", version + ".json"),
    page: join(root, "etat", version + ".html"),
  };
}
type Slot = keyof ReturnType<typeof destinations>;
type Change = { slot: Slot; before: string; after: string };
type Journal = { schema: 1; id: string; mode: Mode; changes: Change[] };
const tree = (name: Slot) => ["base", "compatibilite", "sources"].includes(name);
const marker = (store: Store) => join(store.root, "migration-atelier.json");
const history = (store: Store, id: string) => join(store.root, "revisions", "atelier-" + id);

function checkedInventory(root: string, hash: string) {
  const info = inventory(root, hash);
  const expected = new Set(["manifest.json"]);
  for (const file of info.files) {
    for (const kind of ["original", "personal"] as const) {
      if (file[kind]) expected.add(join(kind, file.path));
    }
  }
  function visit(folder: string) {
    for (const child of readdirSync(join(root, folder), { withFileTypes: true })) {
      const path = join(folder, child.name);
      verify(!child.isSymbolicLink(), "lien dans les sources Atelier");
      if (child.isDirectory()) visit(path);
      else verify(child.isFile() && expected.delete(path), "fichier hors inventaire Atelier");
    }
  }
  visit("");
  verify(expected.size === 0, "source Atelier manquante");
  return info;
}

function fingerprint(store: Store, path: string, directory = false) {
  checkPath(store.layout.home, path);
  if (!existsSync(path)) return null;
  if (directory) {
    const file = join(path, "manifest.json");
    checkPath(path, file);
    const hash = fileHash(file);
    checkedInventory(path, hash);
    return hash;
  }
  verify(lstatSync(path).isFile(), "fichier de migration inattendu");
  return fileHash(path);
}

const pendingRestore = "terminez la restauration de T3 avant la migration";

function verifyEmptyStage(vault: string, stage: string) {
  const known = new Set<string>();
  for (const file of Object.keys(templateSnapshot(vault))) {
    for (let dir = dirname(file); dir !== "."; dir = dirname(dir)) known.add(dir);
  }
  function visit(relative: string) {
    const dir = join(stage, relative);
    checkPath(vault, dir);
    verify(lstatSync(dir).isDirectory(), pendingRestore);
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const child = join(relative, entry.name);
      verify(entry.isDirectory() && !entry.isSymbolicLink() && known.has(child), pendingRestore);
      visit(child);
    }
  }
  visit("");
}

function requireIdle(store: Store) {
  const { layout, root } = store;
  workRoot(layout.home, root);
  verify(
    layout.vault === join(root, "windows-" + version) && store.kit === join(root, "maintenance"),
    "installation Atelier inattendue",
  );
  ensureClosed(layout);
  const pending = join(root, "reprise.json");
  const preferences = join(layout.vault, preferenceStage);
  checkPath(root, pending);
  checkPath(root, preferences);
  verify(!existsSync(pending) || json(pending).active === false, pendingRestore);
  verify(
    !readdirSync(root).some((entry) => /^windows-/i.test(entry) && entry !== "windows-" + version),
    "autre edition T3 presente",
  );
  if (!existsSync(preferences)) return false;
  verifyEmptyStage(layout.vault, preferences);
  return true;
}

function overlays(store: Store, kit: LocalKit) {
  const paths = destinations(store);
  verify(kit.preview && sha.test(kit.preview), "sources de compatibilite manquantes");
  const base = checkedInventory(paths.base, kit.origin);
  const preview = checkedInventory(paths.compatibilite, kit.preview);
  checkedInventory(paths.sources, kit.origin);
  verify(
    base.commit === baseline &&
      preview.commit === trialRevision &&
      base.version === version &&
      preview.version === version,
    "edition de sources inconnue",
  );
  const source = base.files.find((file) => file.path === "melvyn/settings/" + client);
  const preset = source ? json(join(paths.base, "personal", source.path)) : undefined;
  return {
    themes: base.files.filter((file) => file.path.startsWith("melvyn/themes/")),
    details: preset?.threadDetailsItems,
    duration: preset ? preset.panelAnimationDurationMs : null,
  };
}

export function migrationState(store: Store) {
  const hasStage = requireIdle(store);
  if (hasStage) verify(templateManifest(store.layout.vault), pendingRestore);
  verify(installationComplete(store), "installation Atelier incomplete");
  const kit = localKit(store, true);
  const record = recordOf(store, version);
  verify(record.commit === baseline && record.origin === kit.origin, "sources de T3 inattendues");
  const mode = inspect(store.layout, record.signature);
  const source = overlays(store, kit);
  const files = destinations(store);
  const state = {
    ...files,
    machine: join(store.layout.preferences, "environment-id"),
    choix: join(store.root, "preference.json"),
    installation: join(store.root, "installation.json"),
  };
  const tracked = [
    "modele",
    "theme",
    "modeleClient",
    "client",
    "reglages",
    "machine",
    "choix",
    "installation",
    "bilan",
    "page",
    "edition",
    "integrite",
  ] as const;
  const hashes = Object.fromEntries(tracked.map((key) => [key, fingerprint(store, state[key])]));
  return { kit, record, mode, ...source, hashes };
}

type State = ReturnType<typeof migrationState>;

function move(store: Store, from: string, to: string, expected: string, directory = false) {
  const home = store.layout.home;
  checkPath(home, from);
  checkPath(home, to);
  if (!directory) return moveVerified(home, from, to, expected);
  verify(
    !existsSync(to) && fingerprint(store, from, true) === expected,
    "sources modifiees pendant la migration",
  );
  powershell("[IO.Directory]::Move($env:ATELIER_FROM,$env:ATELIER_TO)", {
    ATELIER_FROM: from,
    ATELIER_TO: to,
  });
  verify(fingerprint(store, to, true) === expected, "copie des sources incomplete");
}

function finish(store: Store, journal: Journal, digest: string, outcome: "installe" | "restaure") {
  move(store, marker(store), join(history(store, journal.id), outcome + ".json"), digest);
}

export function restoreUpgrade(store: Store, expected: LocalKit | string) {
  const hasStage = requireIdle(store);
  const file = marker(store);
  const hash = fingerprint(store, file);
  verify(hash, "journal de migration absent");
  const plan = json(file) as Journal;
  const paths = destinations(store);
  verify(
    plan.schema === 1 &&
      uuid.test(plan.id) &&
      ["custom", "original"].includes(plan.mode) &&
      Array.isArray(plan.changes) &&
      plan.changes.length > 0 &&
      new Set(plan.changes.map((item) => item.slot)).size === plan.changes.length &&
      plan.changes.every(
        ({ slot, before, after }) =>
          Object.hasOwn(paths, slot) &&
          (plan.mode === "custom" || slot !== "client") &&
          sha.test(before) &&
          sha.test(after) &&
          before !== after,
      ),
    "journal de migration inconnu",
  );
  const folder = history(store, plan.id);
  const planFile = join(folder, "plan.json");
  verify(fingerprint(store, planFile) === hash, "journal de migration modifie");
  function previous(slot: "integrite" | "edition" | "reglages") {
    const backup = join(folder, "avant", slot);
    const path = fingerprint(store, backup) === null ? paths[slot] : backup;
    const change = plan.changes.find((item) => item.slot === slot);
    verify(change && fingerprint(store, path) === change.before, "sauvegarde Atelier non reconnue");
    return json(path);
  }
  const kit = previous("integrite") as LocalKit;
  const record = previous("edition") as RecordData;
  if (typeof expected === "string") requireAtelierOne(kit, expected, record.release.version);
  else verify(isDeepStrictEqual(kit, expected), "autre kit Atelier en attente");
  verify(
    record.release.version === version &&
      record.commit === baseline &&
      record.origin === kit.origin,
    "reprise incompatible avec T3",
  );
  for (const { file, slot } of revisedTools) {
    const change = plan.changes.find((item) => item.slot === slot);
    if (change) {
      verify(
        change.before === kit.hashes[file] && change.after === toolHashes[file],
        "outil de migration inconnu",
      );
    }
  }
  verifyShell(store.layout, record.signature);
  if (hasStage) {
    if (plan.changes.some(({ slot }) => slot === "reglages")) {
      verify(previous("reglages").schema === 2, pendingRestore);
    } else {
      verify(templateManifest(store.layout.vault), pendingRestore);
      verifyTemplates(store.layout.vault);
    }
  }
  let blocked = false;
  for (const { slot, before, after } of [...plan.changes].reverse()) {
    const target = paths[slot];
    const backup = join(folder, "avant", slot);
    const candidate = join(folder, "suite", slot);
    const directory = tree(slot);
    try {
      const current = fingerprint(store, target, directory);
      const old = fingerprint(store, backup, directory);
      if (old === null) {
        verify(current === before, "sauvegarde de migration absente");
        continue;
      }
      verify(
        old === before && (current === after || current === null),
        "fichier modifie depuis la migration",
      );
      if (current) move(store, target, candidate, after, directory);
      else verify(fingerprint(store, candidate, directory) === after, "suppression concurrente");
      move(store, backup, target, before, directory);
    } catch {
      blocked = true;
    }
  }
  verify(!blocked && migrationState(store).mode === plan.mode, "reprise de migration a verifier");
  finish(store, plan, hash, "restaure");
}

function requireSameShell(before: State, prepared: Store) {
  const kit = localKit(prepared, true);
  const record = recordOf(prepared, version);
  const prior = before.record;
  const { signature } = record;
  verify(
    compatibleTools(before.kit, kit) &&
      kit.origin !== before.kit.origin &&
      kit.preview !== before.kit.preview &&
      record.commit === baseline &&
      kit.origin === record.origin &&
      record.release.digest === prior.release.digest &&
      record.release.size === prior.release.size &&
      signature.exe === prior.signature.exe &&
      isDeepStrictEqual(signature.original, prior.signature.original) &&
      isDeepStrictEqual(signature.unpacked, prior.signature.unpacked),
    "nouvelle edition incompatible avec T3 installe",
  );
  return { kit, record, ...overlays(prepared, kit) };
}

export function commitUpgrade(store: Store, prepared: Store, before: State) {
  checkPath(store.root, prepared.root);
  const next = requireSameShell(before, prepared);
  verify(
    isDeepStrictEqual(before, migrationState(store)),
    "installation modifiee pendant la preparation",
  );
  const { layout } = store;
  const paths = destinations(store);
  const incoming = destinations(prepared);
  const plan: Journal = { schema: 1, id: randomUUID(), mode: before.mode, changes: [] };
  const folder = history(store, plan.id);
  checkPath(store.root, folder);
  verify(!existsSync(folder), "sauvegarde deja presente");
  mkdirSync(join(folder, "avant"), { recursive: true });
  const staging = join(folder, "suite");
  mkdirSync(staging);
  const stage = (slot: Slot, oldHash: string | null, newHash: string, from = incoming[slot]) => {
    verify(oldHash && sha.test(oldHash) && sha.test(newHash), "empreinte de migration manquante");
    if (newHash === oldHash) return;
    const target = join(staging, slot);
    if (tree(slot)) move(store, from, target, newHash, true);
    else {
      checkPath(prepared.root, from);
      cloneFile(from, target);
      verify(fileHash(target) === newHash, "fichier de migration modifie");
    }
    plan.changes.push({ slot, before: oldHash, after: newHash });
  };
  const replacements: Record<string, string> = {};
  const stageSettings = (slot: "modeleClient" | "client" | "reglages", data: Settings) => {
    const prior = before.hashes[slot];
    verify(prior, "empreinte de preferences manquante");
    const target = join(staging, slot);
    checkPath(store.root, target);
    save(target, data);
    const hash = fileHash(target);
    verify(hash !== prior && isDeepStrictEqual(json(target), data), "preferences non verifiees");
    plan.changes.push({ slot, before: prior, after: hash });
    return hash;
  };
  if (!isDeepStrictEqual(before.themes, next.themes)) {
    const machine = join(layout.preferences, "environment-id");
    checkPath(layout.home, machine);
    const id = readFileSync(machine, "utf8").trim();
    const generated = (base: string) => {
      const source = join(base, "personal", "melvyn");
      checkPath(base, join(source, "themes", "composer.css"));
      return customTheme(id, source);
    };
    const previous = generated(paths.base);
    const modern = generated(incoming.base);
    if (!isDeepStrictEqual(previous, modern)) {
      verify(isDeepStrictEqual(readJson(paths.modele), previous), "modele de theme personnalise");
      const replacement = join(prepared.root, "theme.json");
      save(replacement, modern);
      const hash = fileHash(replacement);
      stage("modele", before.hashes.modele, hash, replacement);
      if (
        before.mode === "custom" &&
        before.hashes.theme &&
        isDeepStrictEqual(readJson(paths.theme), previous)
      ) {
        stage("theme", before.hashes.theme, hash, replacement);
      }
      replacements[join("custom", theme)] = hash;
    }
  }
  const newDetails =
    isDeepStrictEqual(before.details, atelierOneItems) &&
    isDeepStrictEqual(next.details, atelierNextItems);
  const newAnimation = defaultPanelDuration(before.duration) && next.duration === atelierPanelDuration;
  if (newDetails || newAnimation) {
    const template = json(paths.modeleClient);
    const profile =
      before.hashes.client && (before.mode === "custom" || newAnimation) ? json(paths.client) : undefined;
    const updateDetails = newDetails && isDeepStrictEqual(template.threadDetailsItems, before.details);
    const updateAnimation =
      newAnimation &&
      defaultPanelDuration(template.panelAnimationDurationMs) &&
      defaultPanelDuration(profile?.panelAnimationDurationMs);
    const refresh = (slot: "modeleClient" | "client", settings: Settings) => {
      const updates: Settings = {};
      if (updateDetails && isDeepStrictEqual(settings.threadDetailsItems, before.details)) {
        updates.threadDetailsItems = next.details;
      }
      if (updateAnimation) updates.panelAnimationDurationMs = next.duration;
      if (Object.keys(updates).length === 0) return;
      return stageSettings(slot, { ...settings, ...updates });
    };
    const hash = refresh("modeleClient", template);
    if (hash) {
      replacements[join("custom", client)] = hash;
      if (before.mode === "custom" && profile) refresh("client", profile);
    }
  }
  if (Object.keys(replacements).length > 0) {
    const files = templateManifest(layout.vault);
    if (files) {
      stageSettings("reglages", {
        ...json(paths.reglages),
        files: { ...files, ...replacements },
      });
    }
  }
  stage("base", before.kit.origin, next.kit.origin);
  stage("compatibilite", before.kit.preview!, next.kit.preview!);
  stage("sources", before.record.origin, next.record.origin);
  for (const [i, slot] of (["copieApp", "copieServeur"] as const).entries()) {
    const oldHash = before.record.signature.custom[i];
    const newHash = next.record.signature.custom[i];
    stage(slot, oldHash, newHash);
    if (before.mode === "custom")
      stage(i === 0 ? "app" : "serveur", oldHash, newHash, incoming[slot]);
  }
  stage("edition", before.hashes.edition, fileHash(incoming.edition));
  for (const { file, slot } of revisedTools) {
    stage(slot, before.kit.hashes[file], next.kit.hashes[file]);
  }
  stage("integrite", before.hashes.integrite, fileHash(incoming.integrite));
  if (before.hashes.bilan && before.hashes.page && noticeFor(store, version)) {
    updateStatus(prepared, next.record, before.mode === "custom" ? "installed" : "ready");
    for (const slot of ["bilan", "page"] as const)
      stage(slot, before.hashes[slot], fileHash(incoming[slot]));
  }
  verify(
    isDeepStrictEqual(before, migrationState(store)),
    "installation modifiee pendant la preparation",
  );
  const journal = join(folder, "plan.json");
  save(journal, plan);
  const hash = fileHash(journal);
  checkPath(store.root, marker(store));
  const pending = join(folder, "en-attente.json");
  cloneFile(journal, pending);
  move(store, pending, marker(store), hash);
  try {
    verify(fileHash(marker(store)) === hash, "journal incomplet");
    ensureClosed(layout);
    for (const { slot, before: prior, after } of plan.changes) {
      if (slot === "app" || slot === "serveur") ensureClosed(layout);
      move(store, paths[slot], join(folder, "avant", slot), prior, tree(slot));
      move(store, join(staging, slot), paths[slot], after, tree(slot));
    }
    const current = migrationState(store);
    verify(
      current.mode === before.mode &&
        isDeepStrictEqual(current.kit, next.kit) &&
        isDeepStrictEqual(current.record, next.record),
      "edition Atelier incomplete",
    );
    finish(store, plan, hash, "installe");
  } catch (error) {
    restoreUpgrade(store, before.kit);
    throw error;
  }
}

function signedVersion(store: Store) {
  const binary = join(store.layout.program, executable);
  checkPath(store.layout.home, binary);
  verifyPublisher(binary);
  const installed = versionInfo(store.layout.program);
  verify(
    installed.version === version && baseline.startsWith(installed.short),
    "version T3 incompatible avec la migration",
  );
  return installed.version;
}

export async function upgradeIfNeeded(
  store: Store,
  directory: string,
  setup: (target: Store, directory: string) => Promise<void>,
) {
  checkPath(store.root, marker(store));
  if (!existsSync(store.kit) && !existsSync(marker(store))) return false;
  return await locked(
    store,
    "preparation",
    async () => {
      const target = json(join(directory, "package.json")).version;
      verify(typeof target === "string", "version Atelier inconnue");
      if (existsSync(marker(store))) {
        await locked(store, "activation", async () => restoreUpgrade(store, target), 30000);
      }
      const current = localKit(store, true);
      const changes = join(directory, "changes");
      const base = readChanges(changes, "base").info;
      const preview = readChanges(changes, "compatibilite").info;
      if (current.origin === base.manifest && current.preview === preview.manifest) return false;
      requireAtelierOne(current, target, signedVersion(store));
      const before = await locked(store, "activation", async () => migrationState(store), 30000);
      verify(isDeepStrictEqual(before.kit, current), "kit Atelier modifie");
      const { name, dir } = stageNames(store);
      try {
        const prepared = getStore({
          ...store.layout,
          home: dir,
          vault: join(dir, "AppData", "Local", "T3Code-Melvyn", "windows-" + version),
        });
        mkdirSync(prepared.root, { recursive: true });
        console.log("2/5 · Préparation séparée de la mise à jour Atelier");
        await setup(prepared, directory);
        const kit = localKit(prepared, true);
        verify(
          kit.origin === base.manifest &&
            kit.preview === preview.manifest &&
            compatibleTools(current, kit),
          "outils Atelier incompatibles",
        );
        console.log("3/5 · Reconstruction et tests de T3 Code", version);
        verify(
          await prepareUpdate(
            prepared,
            version,
            undefined,
            (message) => console.log("      " + message),
            store,
          ),
          "preparation interrompue - edition actuelle conservee",
        );
        await locked(
          store,
          "activation",
          async () => {
            signedVersion(store);
            verify(isDeepStrictEqual(kit, localKit(prepared, true)), "kit de preparation modifie");
            console.log("4/5 · Vérification de l’édition et des sauvegardes");
            commitUpgrade(store, prepared, before);
          },
          30000,
        );
        console.log("5/5 · Atelier mis à jour. Ton choix d’interface est conservé.");
        return true;
      } finally {
        try {
          recycleStage(store, name);
        } catch {
          console.warn(
            "Un dossier temporaire reste dans le répertoire de travail. Voir docs/depannage.md.",
          );
        }
      }
    },
    30000,
  );
}
