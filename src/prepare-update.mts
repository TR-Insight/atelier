import { dirname, join, resolve } from "node:path";
import { existsSync, statfsSync, renameSync, realpathSync, readFileSync } from "node:fs";
import { constants, setPriority } from "node:os";
import { checkPath, executable, fileHash, verify } from "./switch.mts";
import {
  applyMerge,
  baseline,
  capture,
  checkout,
  inventory,
  isNewer,
  objectId,
  planMerge,
  releasePattern,
  trialRevision,
} from "./overlay.mts";
import {
  assetName,
  downloadInstaller,
  fetchRelease,
  post,
  unpack,
  validateInstaller,
  versionInfo,
  type Notice,
  type Phase,
  type Release,
} from "./win-release.mts";
import {
  cachedFile,
  localKit,
  locked,
  noticeFor,
  recordExists,
  recordOf,
  recycleStage,
  snapshotPair,
  stageNames,
  updateStatus,
  versionLayout,
  type LocalKit,
  type Store,
} from "./update-store.mts";
import { compileClient, smoke } from "./build-client.mts";
import { packageWindows } from "./pack.mts";

export async function review(store: Store, version: string) {
  verify(releasePattern.test(version), "version stable attendue");
  if (noticeFor(store, version)) return;
  const data: Notice = { version, phase: "review", highlights: [], conflicts: 0, preserved: 0 };
  post(store.root, data);
  try {
    const publication = await fetchRelease(version);
    if (noticeFor(store, version)?.phase === "review")
      post(store.root, { ...data, highlights: publication.highlights });
  } catch {}
}
export async function containsPreview(commit: string) {
  if (commit === trialRevision) return true;
  if (commit === baseline || !objectId.test(commit)) return false;
  try {
    const response = await fetch(
      "https://api.github.com/repos/pingdotgg/t3code/compare/" +
        trialRevision +
        "..." +
        commit +
        "?per_page=1",
      {
        headers: { "User-Agent": "T3Code-Windows-Local", Accept: "application/vnd.github+json" },
        redirect: "error",
        signal: AbortSignal.timeout(24000),
      },
    );
    if (!response.ok) return false;
    const value = (await response.json()) as {
      status: string;
      merge_base_commit: { sha: string };
      behind_by: number;
    };
    return (
      value.status === "ahead" &&
      value.behind_by === 0 &&
      value.merge_base_commit.sha === trialRevision
    );
  } catch {
    return false;
  }
}
export async function selectOrigin(store: Store, tools: LocalKit, current: string, commit: string) {
  if (recordExists(store, current)) {
    const installed = recordOf(store, current, false);
    if (installed.commit !== baseline) {
      const dir = join(versionLayout(store, current).vault, "sources");
      return { dir, info: inventory(dir, installed.origin) };
    }
  }
  if (tools.preview && (await containsPreview(commit))) {
    const dir = join(store.kit, "compatibilite");
    const info = inventory(dir, tools.preview);
    verify(info.commit === trialRevision, "revision de compatibilite non verifiee");
    return { dir, info };
  }
  const dir = join(store.kit, "base");
  const info = inventory(dir, tools.origin);
  verify(info.commit === baseline, "base de personnalisation invalide");
  return { dir, info };
}
function requireSpace(folder: string) {
  const stats = statfsSync(folder);
  verify(stats.bavail * stats.bsize >= 9 * 1024 ** 3, "espace insuffisant");
}
export function localInstaller(store: Store, version: string) {
  const updater = join(dirname(store.root), "t3code-updater");
  const options = [join(updater, "pending", assetName(version)), join(updater, "installer.exe")];
  const found = options.filter((p) => existsSync(p));
  for (const path of found) checkPath(store.layout.home, path);
  return found;
}
export async function prepareUpdate(
  store: Store,
  version: string,
  download?: string,
  progress?: (label: string) => void,
  scratch: Store = store,
) {
  verify(releasePattern.test(version), "version stable requise");
  const pending = download ? cachedFile(store, version, download) : undefined;
  const here = versionInfo(store.layout.program);
  verify(
    pending ? isNewer(version, here.version) : version === here.version,
    "version non proposee",
  );
  try {
    setPriority(0, constants.priority.PRIORITY_BELOW_NORMAL);
  } catch {}
  return await locked(store, "preparation", async () => {
    const notice: Notice = {
      version,
      phase: "verify",
      highlights: noticeFor(store, version)?.highlights ?? [],
      conflicts: 0,
      preserved: 0,
    };
    const phase = (value: Phase) => {
      notice.phase = value;
      post(store.root, notice);
    };
    let reason = "tools";
    let temp: { name: string; dir: string } | undefined;
    try {
      const tools = localKit(store, true);
      if (recordExists(store, version)) {
        const record = recordOf(store, version);
        reason = "integrity";
        if (pending) await validateInstaller(pending, record.release);
        else
          verify(
            here.short === record.commit.slice(0, here.short.length),
            "revision installee differente",
          );
        updateStatus(store, record, "ready");
        return true;
      }
      phase("verify");
      reason = "space";
      requireSpace(store.root);
      reason = "internet";
      progress?.("Vérification de la version et de la signature Windows");
      const release: Release = await fetchRelease(version);
      notice.highlights = release.highlights;
      post(store.root, notice);
      if (scratch !== store) checkPath(scratch.root, store.root);
      temp = stageNames(scratch);
      const dir = temp.dir;
      let installer = pending;
      if (!installer) {
        for (const candidate of localInstaller(store, version)) {
          try {
            await validateInstaller(candidate, release);
            installer = candidate;
            break;
          } catch {}
        }
        if (!installer) installer = await downloadInstaller(join(dir, "installation"), release);
      }
      reason = "integrity";
      await validateInstaller(installer, release);
      reason = "tools";
      const windows = unpack(dir, installer);
      const original = versionInfo(windows);
      verify(original.version === version, "version Windows differente");
      if (!pending) {
        verify(
          original.short === here.short &&
            fileHash(join(windows, executable)) ===
              fileHash(join(store.layout.program, executable)),
          "executable installe different",
        );
      }
      reason = "sources";
      progress?.("Récupération du code de cette version");
      const repo = join(dir, "src");
      const commit = checkout(repo, version, original.short);
      const base = await selectOrigin(store, tools, here.version, commit);
      phase("merge");
      reason = "compatibility";
      progress?.("Comparaison des changements et détection des conflits");
      const plan = planMerge(base.dir, repo, base.info);
      if (plan.conflicts.length) {
        notice.conflicts = plan.conflicts.length;
        notice.files = plan.conflicts;
        phase("conflict");
        return false;
      }
      applyMerge(repo, plan);
      const kit = join(dir, "edition");
      const source = join(kit, "sources");
      const inventory = capture(
        source,
        repo,
        commit,
        version,
        base.info.files
          .filter((f) => f.original !== f.personal || existsSync(join(repo, f.path)))
          .map((f) => f.path),
      );
      const origin = fileHash(join(source, "manifest.json"));
      notice.preserved = inventory.files.length;
      phase("build");
      const env = join(dir, "compilation");
      checkPath(scratch.root, env);
      try {
        progress?.("Installation des dépendances du client");
        const next: Record<string, string> = {
          dependances: "Contrôle du code et des types",
          "lint et types": "Compilation de l’interface",
          compilation: "Exécution des tests",
          tests: "Assemblage de l’interface et de la fenêtre Windows",
        };
        compileClient(
          repo,
          env,
          inventory,
          join(store.kit, "pnpm.exe"),
          () => phase("test"),
          (stage) => progress?.(next[stage]),
        );
      } catch (error) {
        if (error instanceof Error) {
          const cause = new Map([
            ["T3/echec dependances", "dependencies"],
            ["T3/echec lint et types", "lint"],
            ["T3/echec compilation", "compile"],
            ["T3/echec tests", "tests"],
          ]);
          reason = cause.get(error.message) ?? "compatibility";
        }
        throw error;
      }
      const resources = join(dir, "nouveau");
      await packageWindows({
        repo,
        source: join(windows, "resources"),
        stage: resources,
        version,
        commit,
        progress,
      });
      progress?.("Essai de démarrage sur un profil vide");
      smoke(windows, resources, dir);
      progress?.("Vérification du paquet et des réglages");
      const record = snapshotPair(kit, windows, resources, release, {
        commit,
        files: inventory.files.length,
        origin,
        overlap: plan.overlap,
        adopted: plan.adopted,
      });
      const { vault } = versionLayout(store, version);
      checkPath(scratch.root, kit);
      verify(
        !existsSync(vault) && realpathSync(kit).toLowerCase() === resolve(kit).toLowerCase(),
        "dossier de version deja present",
      );
      progress?.("Vérification des archives de restauration");
      renameSync(kit, vault);
      recordOf(store, version);
      updateStatus(store, record, "ready");
      return true;
    } catch (error) {
      if (error instanceof Error && /^T3\/[A-Za-z0-9 -]{1,70}$/.test(error.message))
        progress?.("Contrôle interrompu · " + error.message.slice(3));
      else if (error instanceof Error && "code" in error && typeof error.code === "string" && /^(?:E[A-Z_]{1,24}|ERR_[A-Z_]{1,32})$/.test(error.code))
        progress?.("Contrôle interrompu · " + error.code);
      post(store.root, { ...notice, phase: "failed", reason });
      return false;
    } finally {
      if (temp)
        try {
          recycleStage(scratch, temp.name);
        } catch {
          progress?.(
            "Un dossier temporaire reste dans le répertoire de travail. Voir docs/depannage.md.",
          );
        }
    }
  });
}
export function localVersion(store: Store) {
  const location = join(store.layout.program, "resources", "app.asar");
  checkPath(store.layout.home, location);
  if (existsSync(location)) return versionInfo(store.layout.program).version;
  const file = join(store.root, "reprise.json");
  checkPath(store.root, file);
  const marker = JSON.parse(readFileSync(file, "utf8"));
  verify(
    marker.active === true &&
      releasePattern.test(marker.version) &&
      recordExists(store, marker.version),
    "version interrompue non trouvee",
  );
  return marker.version as string;
}
