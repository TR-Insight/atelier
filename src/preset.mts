import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import {
  atelierPanelDuration,
  checkPath,
  cloneFile,
  defaultPanelDuration,
  fileHash,
  json,
  keys,
  moveVerified,
  prefFiles,
  preferenceStage,
  providers,
  save,
  templateManifest,
  templateSnapshot,
  theme,
  verify,
  verifyTemplates,
  type Layout,
  type Settings,
} from "./switch.mts";
import type { Store } from "./update-store.mts";

export function readJson(path: string) {
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, "")) : {};
}

export function customTheme(environment: string, source: string) {
  assert(/^[a-z0-9._-]{8,90}$/i.test(environment), "Invalid T3 environment");
  const theme = readJson(join(source, "themes", "claude-code.json"));
  const french: Record<string, string> = {
    "T3 Code home": "Accueil T3 Code",
    "Search threads": "Rechercher des fils",
    "New thread": "Nouveau fil",
    "Settle thread": "Clore le fil",
    "Archive thread": "Archiver le fil",
    Issues: "Tickets",
    "Add panel surface": "Ajouter une surface au panneau",
  };
  assert(
    theme.name === "Atelier" &&
      theme.appearance === "dark" &&
      theme.variants?.light &&
      theme.colors.accent === theme.accent,
  );
  const styles = ["windows.css", "navigation.css", "inspector.css"];
  if (existsSync(join(source, "themes", "composer.css"))) styles.push("composer.css");
  const sheets = styles.map((file) => readFileSync(join(source, "themes", file), "utf8"));
  theme.css = sheets
    .join("\n")
    .replaceAll("__LOCAL_ENVIRONMENT_ID__", environment)
    .replace(/\[aria-label="([^"]+)"\]/g, (selector: string, label: string) =>
      french[label] ? ":is(" + selector + ',[aria-label="' + french[label] + '"])' : selector,
    );
  assert(
    theme.css.length <= 100000 &&
      !theme.css.includes("__LOCAL_ENVIRONMENT_ID__") &&
      !/url\s*\(|@import/i.test(theme.css),
  );
  return theme;
}

type Favorite = { provider: string; model: string };

function manualSkills(layout: Layout, source: string) {
  const skill = join(source, "skills", "sub-chat");
  const original = readFileSync(join(skill, "SKILL.md"), "utf8").replaceAll("\r\n", "\n");
  const instructions = original
    .split("\n")
    .filter((l) => l.startsWith("- ") && !l.includes("bloc") && !l.includes("Si les outils"))
    .join("\n");
  verify(
    [
      "t3_project_list",
      "t3_thread_launch",
      "t3_thread_list",
      "t3_thread_send",
      "t3_thread_read",
      "t3_thread_wait",
    ].every((t) => instructions.includes(t)),
    "contenu du skill",
  );
  for (const agent of providers) {
    const rel = join(agent, "skills", "sub-chat");
    checkPath(layout.home, join(layout.home, rel));
    if (!existsSync(join(layout.home, agent)) || existsSync(join(layout.home, rel))) continue;
    const dest = join(layout.vault, "custom", rel);
    mkdirSync(dest, { recursive: true });
    const header = [
      "---",
      "name: sub-chat",
      "description: Prépare et suis les sous-chats demandés dans T3 Code, sur invocation manuelle de /sub-chat.",
      ...(agent === ".claude" ? ["disable-model-invocation: true", "user-invocable: true"] : []),
      "---",
    ];
    const body = [
      header.join("\n"),
      "Utilise ce mode uniquement dans T3 Code, sur demande explicite. Si la mission manque, demande-la avant de créer un fil. Si les outils T3 ne sont pas disponibles, dis-le. Conserve les limites de la demande, les autorisations du projet et le choix de machine. Reste sur la machine actuelle sauf demande explicite.",
      "Chaque fil lancé par un agent apparaît sous le fil qui le lance. Donne à chaque sous-chat son contexte, son objectif et le résultat à rendre dans son propre fil. Aucun nom spécial, groupe ou envoi de secret n’est nécessaire. Ne demande pas de délégation supplémentaire sans instruction.",
      instructions,
      "Quand l’utilisateur veut déplacer le fil actuel, utilise le transfert T3 avec confirmation. Un transfert ne nécessite pas de nouveau sous-chat.",
    ];
    writeFileSync(join(dest, "SKILL.md"), body.join("\n\n") + "\n", { flag: "wx" });
    if (agent === ".codex") {
      const yaml = readFileSync(join(skill, "agents", "openai.yaml"), "utf8").trimEnd();
      verify(!yaml.includes("policy:"), "politique du skill");
      mkdirSync(join(dest, "agents"));
      writeFileSync(
        join(dest, "agents", "openai.yaml"),
        yaml + "\npolicy:\n  allow_implicit_invocation: false\n",
        { flag: "wx" },
      );
    }
  }
}

function select(name: string, input: Settings) {
  return Object.fromEntries(
    keys[name].filter((k) => Object.hasOwn(input, k)).map((k) => [k, input[k]]),
  );
}
function existing(path: string) {
  return existsSync(path) ? json(path) : {};
}
function configured(directory: string, client: Settings, server: Settings) {
  const { panelAnimationDurationMs, ...ui } = json(join(directory, "settings", "client-settings.json"));
  const preset = json(join(directory, "settings", "settings.json"));
  const favorites: Favorite[] = [...((server.favorites ?? client.favorites ?? []) as Favorite[])];
  for (const item of preset.favorites as Favorite[]) {
    if (!favorites.some((f) => f.provider === item.provider && f.model === item.model))
      favorites.push(item);
  }
  return {
    "settings.json": {
      ...server,
      defaultTheme: preset.defaultTheme,
      defaultAppearance: preset.defaultAppearance,
      threadGroupsEnabled: true,
      favorites,
    },
    "client-settings.json": {
      ...client,
      ...ui,
      ...(panelAnimationDurationMs === atelierPanelDuration &&
      defaultPanelDuration(client.panelAnimationDurationMs)
        ? { panelAnimationDurationMs }
        : {}),
      confirmQuit: client.confirmQuit ?? ui.confirmQuit,
      confirmThreadArchive: client.confirmThreadArchive ?? ui.confirmThreadArchive,
      threadDetailsItems: {
        ...(client.threadDetailsItems as Settings),
        ...(ui.threadDetailsItems as Settings),
      },
      sendShortcut: "enter",
      showSkillsInSlashMenu: true,
    },
  } as Record<string, Settings>;
}
function snapshotPreferences(layout: Layout, source: string, directory: string) {
  const envFile = join(layout.preferences, "environment-id");
  checkPath(layout.home, envFile);
  verify(existsSync(envFile), "ouvrez T3 Code une premiere fois");
  const environment = readFileSync(envFile, "utf8").trim();
  const base: Record<string, Settings> = {};
  for (const name of prefFiles) {
    const target = join(layout.preferences, name);
    checkPath(layout.home, target);
    base[name] = select(name, existing(target));
    save(join(directory, "original", name), base[name]);
  }
  const custom = configured(source, base["client-settings.json"], base["settings.json"]);
  for (const name of prefFiles) save(join(directory, "custom", name), select(name, custom[name]));
  const oldTheme = join(layout.preferences, theme);
  checkPath(layout.home, oldTheme);
  if (existsSync(oldTheme)) cloneFile(oldTheme, join(directory, "original", theme));
  save(join(directory, "custom", theme), customTheme(environment, source));
  manualSkills({ ...layout, vault: directory }, source);
  save(join(directory, "reglages.json"), { schema: 2, files: templateSnapshot(directory) });
}
export function preparePreferences(store: Store, scratch: string) {
  const { layout } = store;
  const marker = join(layout.vault, "reglages.json");
  const pending = join(layout.vault, preferenceStage);
  checkPath(layout.home, marker);
  checkPath(layout.home, pending);
  if (
    existsSync(marker) ||
    (!existsSync(pending) &&
      prefFiles.every((f) => existsSync(join(layout.vault, "custom", f))) &&
      existsSync(join(layout.vault, "switch.mts")))
  ) {
    verifyTemplates(layout.vault);
    return;
  }
  if (!existsSync(pending)) {
    const source = join(store.kit, "base", "personal", "melvyn");
    const directory = join(scratch, "reglages");
    checkPath(store.root, directory);
    checkPath(store.root, source);
    verify(!existsSync(directory), "dossier de preferences occupe");
    snapshotPreferences(layout, source, directory);
    mkdirSync(layout.vault, { recursive: true });
    renameSync(directory, pending);
  }
  const temporary = join(pending, "reglages.json");
  checkPath(layout.home, temporary);
  const expected = fileHash(temporary);
  const files = templateManifest(pending);
  verify(files, "inventaire de preferences manquant");
  for (const [rel, hash] of Object.entries(files)) {
    const src = join(pending, rel);
    const target = join(layout.vault, rel);
    checkPath(layout.home, target);
    if (existsSync(target))
      verify(hash !== null && fileHash(target) === hash, "sauvegarde de preferences differente");
    else if (hash !== null) {
      mkdirSync(dirname(target), { recursive: true });
      moveVerified(layout.home, src, target, hash);
    }
  }
  verify(
    isDeepStrictEqual(files, templateSnapshot(layout.vault)),
    "sauvegarde de preferences incomplete",
  );
  moveVerified(layout.home, temporary, marker, expected);
  verifyTemplates(layout.vault);
}
