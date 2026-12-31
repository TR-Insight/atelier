import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import {
  existsSync,
  readFileSync,
  mkdirSync,
  lstatSync,
  readdirSync,
  rmdirSync,
  unlinkSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import {
  asars,
  binaryMode,
  checkPath,
  createWork,
  recycleWork,
  workRoot,
  cloneFile,
  ensureClosed,
  fileHash,
  fileIdentity,
  inspect,
  json,
  moveVerified,
  nativeSignature,
  prefFiles,
  providers,
  theme,
  production,
  save,
  switchMode,
  verify,
  verifyShell,
  verifyTemplates,
  type Layout,
  type Mode,
  type Signature,
} from "./switch.mts";
import { inventory, objectId, releasePattern } from "./overlay.mts";
import { atomicJson, assetName, post, type Notice, type Release } from "./win-release.mts";

export type Store = { root: string; kit: string; layout: Layout };
export type RecordData = {
  schema: 1;
  release: Release;
  commit: string;
  signature: Signature;
  files: number;
  origin: string;
  overlap: number;
  adopted: number;
  tested: boolean;
};
export type LocalKit = {
  schema: 1;
  origin: string;
  preview?: string;
  hashes: Record<string, string>;
};
export const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const sha = /^[a-f0-9]{64}$/;
export function getStore(layout = production()): Store {
  const root = dirname(layout.vault);
  const kit = join(root, "maintenance");
  checkPath(layout.home, kit);
  return { root, kit, layout };
}
export function localKit(store: Store, all = false): LocalKit {
  const file = join(store.kit, "integrite.json");
  checkPath(store.root, file);
  const info: LocalKit = JSON.parse(readFileSync(file, "utf8"));
  verify(
    info.schema === 1 && sha.test(info.origin) && (!info.preview || sha.test(info.preview)),
    "kit de maintenance invalide",
  );
  const names = Object.keys(info.hashes);
  verify(
    ["update.mts", "update-bridge.cts", "update-store.mts", "node.exe", "pnpm.exe"].every((x) =>
      names.includes(x),
    ),
    "kit local incomplet",
  );
  for (const name of names) {
    if (!all && !/\.[mc]ts$/.test(name)) continue;
    const target = join(store.kit, name);
    checkPath(store.kit, target);
    verify(
      lstatSync(target).isFile() && fileHash(target) === info.hashes[name],
      "outil local modifie",
    );
  }
  return info;
}
export function versionLayout(store: Store, version: string) {
  verify(releasePattern.test(version), "version attendue");
  const vault = join(store.root, "windows-" + version);
  checkPath(store.root, vault);
  return { ...store.layout, vault };
}
export function noticeFor(store: Store, version: string) {
  verify(releasePattern.test(version), "version du bilan");
  const file = join(store.root, "etat", version + ".json");
  if (!existsSync(file)) return;
  checkPath(store.root, file);
  const notice: Notice = JSON.parse(readFileSync(file, "utf8"));
  verify(notice.version === version, "bilan inattendu");
  return notice;
}
export function archiveHashes(dir: string) {
  return asars.map((file) => {
    const target = join(dir, file);
    checkPath(dir, target);
    verify(lstatSync(target).isFile(), "archive manquante");
    return fileHash(target);
  });
}
export function snapshotPair(
  dir: string,
  windows: string,
  resources: string,
  release: Release,
  stats: { commit: string; files: number; origin: string; overlap: number; adopted: number },
): RecordData {
  verify(releasePattern.test(release.version) && sha.test(release.digest), "publication manquante");
  mkdirSync(dir, { recursive: true });
  for (const name of asars) {
    cloneFile(join(windows, "resources", name), join(dir, "original", "resources", name));
    cloneFile(join(resources, name), join(dir, "custom", "resources", name));
  }
  const signature = {
    original: archiveHashes(join(dir, "original", "resources")),
    custom: archiveHashes(join(dir, "custom", "resources")),
    ...nativeSignature(dirname(windows), windows),
  };
  const record: RecordData = { schema: 1, release, signature, ...stats, tested: true };
  save(join(dir, "edition.json"), record);
  return record;
}
export function recordOf(store: Store, version: string, deep = true): RecordData {
  const { vault } = versionLayout(store, version);
  const manifest = join(vault, "edition.json");
  checkPath(store.root, manifest);
  const info: RecordData = JSON.parse(readFileSync(manifest, "utf8"));
  const sig = info.signature;
  verify(
    info.schema === 1 &&
      info.tested === true &&
      info.release.version === version &&
      objectId.test(info.commit) &&
      sha.test(info.release.digest) &&
      sha.test(info.origin) &&
      Number.isSafeInteger(info.files) &&
      info.files > 0 &&
      sha.test(sig.exe) &&
      [sig.unpacked, sig.original, sig.custom].every(
        (pair) => Array.isArray(pair) && pair.length === 2 && pair.every((s) => sha.test(s)),
      ),
    "edition non reconnue",
  );
  if (deep) {
    for (const mode of ["original", "custom"] as const) {
      const resources = join(vault, mode, "resources");
      for (const name of asars) checkPath(vault, join(resources, name));
      verify(binaryMode(resources, sig) === mode, "copie de restauration invalide");
    }
    const source = join(vault, "sources");
    checkPath(vault, source);
    const known = inventory(source, info.origin);
    verify(
      known.commit === info.commit &&
        known.files.length === info.files &&
        known.version === version,
      "sources incompatibles",
    );
  }
  return info;
}
export function recordExists(store: Store, version: string) {
  return existsSync(join(versionLayout(store, version).vault, "edition.json"));
}
export function updateStatus(store: Store, record: RecordData, phase: "installed" | "ready") {
  post(store.root, {
    version: record.release.version,
    phase,
    highlights: record.release.highlights,
    preserved: record.files,
    conflicts: 0,
  });
}
export function preferred(store: Store) {
  const file = join(store.root, "preference.json");
  if (!existsSync(file)) return "custom";
  checkPath(store.root, file);
  const value = JSON.parse(readFileSync(file, "utf8"));
  verify(["original", "custom"].includes(value.mode), "choix de version inconnu");
  return value.mode as Mode;
}
export function remember(store: Store, mode: Mode, version: string) {
  verify(releasePattern.test(version), "version inconnue");
  const file = join(store.root, "preference.json");
  checkPath(store.root, file);
  atomicJson(file, { mode, version });
  recordChoice(store, version, mode);
}
export function alive(pid: number) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "EPERM";
  }
}
export async function locked<T>(
  store: Store,
  name: "preparation" | "activation",
  job: () => Promise<T>,
  limit = 1800000,
) {
  const dir = join(store.root, "verrous");
  const path = join(dir, name + ".sqlite");
  checkPath(store.root, path);
  mkdirSync(dir, { recursive: true });
  const lock = new DatabaseSync(path);
  const start = Date.now();
  try {
    for (;;) {
      try {
        lock.exec("BEGIN IMMEDIATE");
        break;
      } catch (e) {
        const code = (e as { errcode?: number }).errcode;
        if (code !== 5 && code !== 6) throw e;
        verify(Date.now() - start < limit, "autre preparation active");
        await wait(Math.min(350, Math.max(1, limit - (Date.now() - start))));
      }
    }
    return await job();
  } finally {
    lock.close();
  }
}
export function stageNames(store: Store) {
  verify(store.root === dirname(store.layout.vault), "racine de travail inattendue");
  return createWork(store.layout);
}
export function recycleStage(store: Store, name: string) {
  verify(
    store.root === dirname(store.layout.vault) && /^[a-f0-9]{14}$/.test(name),
    "nom de travail inattendu",
  );
  recycleWork(store.root, join(store.root, "travail", name));
}
export function cachedFile(store: Store, version: string, file: string) {
  const expected = join(dirname(store.root), "t3code-updater", "pending", assetName(version));
  verify(resolve(file).toLowerCase() === expected.toLowerCase(), "programme hors du cache T3");
  checkPath(store.layout.home, expected);
  verify(lstatSync(expected).isFile(), "telechargement introuvable");
  return expected;
}
const completedOperations = new Map<
  string,
  { store: Store; record: RecordData; target: Mode; resourcesOnly: boolean }
>();
export function applyEdition(
  store: Store,
  record: RecordData,
  target: Mode,
  resourcesOnly: boolean,
  attempt = false,
  onPrepared?: (id: string) => void,
) {
  const version = record.release.version;
  const layout = versionLayout(store, version);
  const current = inspect(layout, record.signature);
  let operation: string | undefined;
  if (current !== target) {
    ensureClosed(layout);
    switchMode(
      layout,
      target,
      attempt,
      { signature: record.signature, templates: store.layout.vault, resourcesOnly, quiet: true },
      (id) => {
        onPrepared?.(id);
        operation = id;
      },
    );
  }
  verify(inspect(layout, record.signature) === target, "activation incomplete");
  if (!attempt) {
    remember(store, target, version);
    if (target === "custom") updateStatus(store, record, "installed");
    if (operation && onPrepared)
      completedOperations.set(operation, { store, record, target, resourcesOnly });
  }
}
export function recoverPair(store: Store, record: RecordData) {
  const layout = versionLayout(store, record.release.version);
  verifyShell(layout, record.signature);
  ensureClosed(layout);
  const folder = join(layout.program, "resources");
  const files = asars.map((name, i) => {
    const dest = join(folder, name);
    checkPath(layout.home, dest);
    const previous = existsSync(dest) ? fileHash(dest) : undefined;
    verify(
      !previous || [record.signature.original[i], record.signature.custom[i]].includes(previous),
      "archive inconnue",
    );
    return { name, dest, previous, i };
  });
  const dir = join(layout.vault, "historique", randomUUID());
  checkPath(layout.home, dir);
  for (const f of files) {
    if (f.previous === record.signature.original[f.i]) continue;
    const fresh = join(dir, f.name);
    cloneFile(join(layout.vault, "original", "resources", f.name), fresh);
    verify(fileHash(fresh) === record.signature.original[f.i], "copie officielle non conforme");
    const saved = join(dir, "avant", f.name);
    if (f.previous) mkdirSync(dirname(saved), { recursive: true });
    ensureClosed(layout);
    verify(
      (existsSync(f.dest) ? fileHash(f.dest) : undefined) === f.previous,
      "ressource modifiee",
    );
    if (f.previous) moveVerified(layout.home, f.dest, saved, f.previous);
    try {
      moveVerified(layout.home, fresh, f.dest, record.signature.original[f.i]);
    } catch (error) {
      if (f.previous && !existsSync(f.dest)) moveVerified(layout.home, saved, f.dest, f.previous);
      throw error;
    }
  }
  verify(
    inspect(layout, record.signature) === "original",
    "retour a la version officielle interrompu",
  );
}

export function installationComplete(store: Store) {
  const marker = join(store.root, "installation.json");
  checkPath(store.root, marker);
  if (!existsSync(marker)) return false;
  const state = JSON.parse(readFileSync(marker, "utf8"));
  if (state.schema !== 1 || !releasePattern.test(state.version)) return false;
  if (!existsSync(store.layout.vault)) return false;
  checkPath(store.root, store.layout.vault);
  verifyTemplates(store.layout.vault);
  return ["custom", "original"].every((mode) =>
    prefFiles.every((file) => {
      const f = join(store.layout.vault, mode, file);
      checkPath(store.root, f);
      return existsSync(f) && lstatSync(f).isFile();
    }),
  );
}
export function completeInstallation(store: Store, version: string) {
  const marker = join(store.root, "installation.json");
  checkPath(store.root, marker);
  verify(releasePattern.test(version), "version invalide");
  atomicJson(marker, { schema: 1, version });
  verify(installationComplete(store), "preferences indisponibles");
}
export function operationLayout(layout: Layout, id: string) {
  verify(uuid.test(id), "identifiant de bascule");
  const history = join(layout.vault, "historique", id);
  checkPath(layout.home, history);
  return history;
}
type Entry = { file: string; before: string | null; after: string | null };
export function recoverSwitch(store: Store, record: RecordData, id: string) {
  const layout = versionLayout(store, record.release.version);
  verifyShell(layout, record.signature);
  ensureClosed(layout);
  const history = operationLayout(layout, id);
  const instructions = join(history, "operations.json");
  const receipt = join(history, "termine.json");
  checkPath(history, instructions);
  checkPath(history, receipt);
  const data = JSON.parse(readFileSync(instructions, "utf8")) as {
    schema: number;
    mode: Mode;
    from: Mode;
    changes: Entry[];
  };
  const { mode, from, changes } = data;
  verify(
    data.schema === 1 &&
      ["custom", "original"].includes(from) &&
      mode === (from === "custom" ? "original" : "custom") &&
      Array.isArray(changes),
    "journal non conforme",
  );
  const resources = asars.map((f) => join(layout.program, "resources", f));
  const allowed = new Set(
    [
      ...resources,
      ...[...prefFiles, theme].map((f) => join(layout.preferences, f)),
      ...providers.flatMap((p) =>
        ["SKILL.md", join("agents", "openai.yaml")].map((f) =>
          join(layout.home, p, "skills", "sub-chat", f),
        ),
      ),
    ].map((p) => relative(layout.home, p)),
  );
  function committed() {
    if (!existsSync(receipt)) return false;
    const raw = readFileSync(receipt, "utf8");
    try {
      const value = JSON.parse(raw);
      return (
        value?.mode === mode &&
        value.changes === changes.length &&
        typeof value.at === "string" &&
        Number.isFinite(Date.parse(value.at))
      );
    } catch {
      return false;
    }
  }
  if (committed()) {
    verify(inspect(layout, record.signature) === mode, "version terminee modifiee");
    remember(store, mode, record.release.version);
    if (mode === "custom") updateStatus(store, record, "installed");
    return;
  }
  const plan = changes.map(({ file, before, after }, i) => {
    verify(
      allowed.delete(file) &&
        [before, after].every((v) => v === null || (typeof v === "string" && sha.test(v))) &&
        before !== after,
      "operation inconnue",
    );
    const target = join(layout.home, file);
    const old = join(history, "avant", String(i)),
      saved = join(history, "annule", String(i));
    checkPath(layout.home, target);
    checkPath(history, old);
    checkPath(history, saved);
    const current = existsSync(target) ? fileHash(target) : null;
    const k = resources.indexOf(target);
    if (k >= 0)
      verify(
        before === record.signature[from][k] && after === record.signature[mode][k],
        "archive de reprise inconnue",
      );
    if (current === before) return null;
    if (k < 0 && after !== null && !existsSync(old) && !existsSync(saved)) {
      const staged = join(history, "stage", String(i));
      checkPath(history, staged);
      if (existsSync(staged) && lstatSync(staged).isFile() && fileHash(staged) === after)
        return null;
    }
    if (current !== null && current !== after) {
      verify(k < 0, "archive locale inconnue");
      return null;
    }
    if (before !== null)
      verify(existsSync(old) && fileHash(old) === before, "sauvegarde de reprise non valide");
    verify(!current || !existsSync(saved), "fichier de restauration occupe");
    return { target, saved, old, before, current };
  });
  ensureClosed(layout);
  for (const entry of plan.reverse()) {
    if (!entry) continue;
    const { target, saved, old, before, current } = entry;
    verify(
      (existsSync(target) ? fileHash(target) : null) === current,
      "fichier modifie pendant la reprise",
    );
    if (current) {
      mkdirSync(dirname(saved), { recursive: true });
      moveVerified(layout.home, target, saved, current);
    }
    if (before) {
      mkdirSync(dirname(target), { recursive: true });
      moveVerified(layout.home, old, target, before);
    }
    verify((existsSync(target) ? fileHash(target) : null) === before, "reprise incomplete");
  }
  verify(inspect(layout, record.signature) === from, "version precedente non restauree");
}

export function recordChoice(store: Store, version: string, mode: Mode) {
  verify(releasePattern.test(version), "version attendue");
  const file = join(store.root, "choix", version + ".json");
  checkPath(store.root, file);
  atomicJson(file, { version, mode });
}
export function respectOfficial(store: Store, version: string) {
  verify(releasePattern.test(version), "version attendue");
  const file = join(store.root, "choix", version + ".json");
  checkPath(store.root, file);
  if (!existsSync(file)) return false;
  const state = JSON.parse(readFileSync(file, "utf8"));
  return state.version === version && state.mode === "original";
}
export function recycleOperation(store: Store, layout: Layout, id: string) {
  const active = completedOperations.get(id);
  verify(active && active.store === store, "bascule non geree");
  const { record, target, resourcesOnly } = active;
  const version = record.release.version;
  workRoot(store.layout.home, store.root);
  verify(
    layout.home === store.layout.home && layout.vault === versionLayout(store, version).vault,
    "emplacement de sauvegarde inattendu",
  );
  const folder = operationLayout(layout, id);
  const resume = join(store.root, "reprise.json");
  const receipt = join(folder, "termine.json");
  const journal = join(folder, "operations.json");
  const before = join(folder, "avant"),
    stage = join(folder, "stage");
  for (const file of [resume, receipt, journal, before, stage]) checkPath(store.root, file);
  const receiptId = fileIdentity(receipt),
    journalId = fileIdentity(journal);
  const state = json(resume),
    done = json(receipt),
    plan = json(journal);
  const from = target === "custom" ? "original" : "custom";
  verify(
    state.active === false && state.version === version && state.id === undefined,
    "reprise en cours",
  );
  verify(
    done.mode === target &&
      typeof done.at === "string" &&
      Number.isFinite(Date.parse(done.at)) &&
      plan.schema === 1 &&
      plan.mode === target &&
      plan.from === from &&
      Array.isArray(plan.changes) &&
      done.changes === plan.changes.length,
    "bascule incomplete",
  );
  const changes = plan.changes;
  function archiveIdentity(file: string, previous: string) {
    checkPath(store.root, file);
    const id = fileIdentity(file);
    verify(
      fileHash(file) === previous && fileIdentity(file) === id,
      "copie de restauration invalide",
    );
    return id;
  }
  const pending: {
    copy: string;
    permanent: string;
    previous: string;
    copyId: string;
    permanentId: string;
  }[] = [];
  for (const [index, name] of asars.entries()) {
    const previous = record.signature[from][index],
      next = record.signature[target][index];
    if (previous === next) continue;
    const entry = changes[pending.length];
    const destination = join(store.layout.program, "resources", name);
    verify(
      entry?.file === relative(layout.home, destination) &&
        entry.before === previous &&
        entry.after === next,
      "archive de bascule inattendue",
    );
    const copy = join(before, String(pending.length));
    const permanent = join(layout.vault, from, "resources", name);
    pending.push({
      copy,
      permanent,
      previous,
      copyId: archiveIdentity(copy, previous),
      permanentId: archiveIdentity(permanent, previous),
    });
  }
  if (resourcesOnly) {
    verify(
      changes.length === pending.length &&
        readdirSync(before).length === pending.length &&
        readdirSync(stage).length === 0 &&
        readdirSync(folder).length === 4,
      "contenu de bascule inattendu",
    );
  }
  completedOperations.delete(id);
  for (const { copy, permanent, previous, copyId, permanentId } of pending) {
    verify(
      archiveIdentity(permanent, previous) === permanentId &&
        archiveIdentity(copy, previous) === copyId &&
        fileIdentity(permanent) === permanentId,
      "copie de restauration remplacee",
    );
    unlinkSync(copy);
  }
  if (resourcesOnly) {
    for (const file of [receipt, journal, before, stage]) checkPath(store.root, file);
    verify(
      fileIdentity(receipt) === receiptId && fileIdentity(journal) === journalId,
      "journal de bascule modifie",
    );
    rmdirSync(before);
    rmdirSync(stage);
    unlinkSync(journal);
    unlinkSync(receipt);
    rmdirSync(folder);
  }
}
