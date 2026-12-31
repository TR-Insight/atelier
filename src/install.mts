import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  checkPath,
  ensureClosed,
  executable,
  fileHash,
  inspect,
  report,
  verify,
} from "./switch.mts";
import { baseline, isNewer } from "./overlay.mts";
import { materialize, readChanges } from "./materialize.mts";
import { installKit } from "./install-kit.mts";
import { preparePreferences } from "./preset.mts";
import { prepareUpdate } from "./prepare-update.mts";
import {
  completeInstallation,
  getStore,
  localKit,
  locked,
  noticeFor,
  recordExists,
  recordOf,
  recycleStage,
  stageNames,
  versionLayout,
  type Store,
} from "./update-store.mts";
import { verifyPublisher, versionInfo } from "./win-release.mts";
import { runtime, commands, binaries, binaryFile } from "./components.mts";
import { activate, resumeIfNeeded } from "./update.mts";
import { upgradeIfNeeded } from "./upgrade.mts";

async function setup(store: Store, directory: string) {
  if (existsSync(store.kit)) {
    const info = localKit(store, true);
    verify(
      info.origin === readChanges(join(directory, "changes"), "base").info.manifest &&
        info.preview === readChanges(join(directory, "changes"), "compatibilite").info.manifest,
      "autre kit deja present",
    );
    const tools = Object.keys(binaries) as (keyof typeof binaries)[];
    verify(
      runtime.every((f) => info.hashes[f] === fileHash(join(directory, "src", f))) &&
        commands.every((f) => info.hashes[f] === fileHash(join(directory, f))) &&
        tools.every((f) => info.hashes[f] === fileHash(binaryFile(directory, f))),
      "autre edition Atelier installee - utilisez le kit correspondant",
    );
    console.log("2/5 · Kit local vérifié");
    return;
  }
  const { name, dir } = stageNames(store);
  try {
    const sources = await materialize(join(directory, "changes"), dir, (i) =>
      console.log("2/5 · Récupération des sources publiques ·", i + 1, "sur 2"),
    );
    installKit(store, directory, sources, dir);
  } finally {
    try {
      recycleStage(store, name);
    } catch {
      console.warn(
        "Un dossier temporaire reste dans le répertoire de travail. Voir docs/depannage.md.",
      );
    }
  }
}
export async function install(store: Store, directory: string) {
  const { layout } = store;
  ensureClosed(layout);
  checkPath(layout.home, join(layout.program, executable));
  verifyPublisher(join(layout.program, executable));
  if (await upgradeIfNeeded(store, directory, setup)) return;
  await resumeIfNeeded(store);
  const { version, short } = versionInfo(layout.program);
  verify(
    version === "0.1.18" ? baseline.startsWith(short) : isNewer(version, "0.1.18"),
    "installez T3 Code 0 1 18 ou plus recent",
  );
  await locked(store, "preparation", async () => setup(store, directory), 30000);
  console.log(
    "3/5 · Reconstruction et tests de T3 Code",
    version,
    "· Plusieurs minutes peuvent être nécessaires.",
  );
  if (
    !recordExists(store, version) &&
    !(await prepareUpdate(store, version, undefined, (message) => console.log("      " + message)))
  ) {
    const phase = noticeFor(store, version);
    console.error("La préparation a échoué.", phase?.reason ?? phase?.phase ?? "");
    console.error("Bilan dans %LOCALAPPDATA%\\T3Code-Melvyn\\etat\\" + version + ".html");
    throw Error("T3/installation non terminee");
  }
  const record = recordOf(store, version);
  await locked(
    store,
    "activation",
    async () => {
      ensureClosed(layout);
      inspect(versionLayout(store, version), record.signature);
      const { name, dir } = stageNames(store);
      try {
        console.log("4/5 · Préparation des préférences et de la restauration");
        preparePreferences(store, dir);
        console.log("5/5 · Activation de l’interface");
        activate(store, record, "custom", false);
        completeInstallation(store, version);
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
  console.log("Atelier est prêt. Ouvre T3 Code comme d’habitude.");
}
if (import.meta.main)
  try {
    await install(getStore(), resolve(import.meta.dirname, ".."));
  } catch (error) {
    report(error);
  }
