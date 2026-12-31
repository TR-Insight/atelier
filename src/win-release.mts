import { execFileSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import {
  createReadStream,
  createWriteStream,
  existsSync,
  lstatSync,
  mkdirSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { setTimeout as wait } from "node:timers/promises";
import { extractFile, uncacheAll } from "@electron/asar";
import { checkPath, executable, verify } from "./switch.mts";
import { releasePattern } from "./overlay.mts";

export type Phase =
  | "review"
  | "verify"
  | "merge"
  | "build"
  | "test"
  | "ready"
  | "conflict"
  | "failed"
  | "installed";
export type Release = { version: string; digest: string; size: number; highlights: string[] };
export type Notice = {
  version: string;
  phase: Phase;
  highlights: string[];
  conflicts: number;
  preserved: number;
  reason?: string;
  files?: string[];
  updated?: string;
};
const upstream = "pingdotgg/t3code";
const curated = /^[-*•]\s+(?!\[[ xX]\])/;
const important =
  /\b(security|critical|vulnerabilit\w*|data loss|corruption|CVE-\d+|breaking change|migration required|privacy)\b/i;
const interest = [
  /\b(windows|win32|powershell|wsl\d?|shortcut[s]?|hotkey[s]?|clipboard|tray)\b/i,
  /\b(sub.?chat[s]?|thread[s]?|sidebar|sub.?agent[s]?|asking|approvals?|questions?|archiv\w*|groups?)\b/i,
  /\b(prompts?|composer|drafts?|stash|dictat\w*|push.to.talk|voice|speech|transcri\w*|microphone|search)\b/i,
  /\b(claude|codex|gpt|agent[s]?|model[s]?|mcp|skills?|context|tokens?|permissions?|sandbox)\b/i,
  /\b(git|commit[s]?|diff[s]?|terminal|worktrees?|branch\w*|file[s]?|project[s]?|browser|workspace[s]?)\b/i,
  /\b(remote|memory|disk|faster|cpu|performance|crash\w*|offline|startup|reconnect\w*)\b/i,
];
export function shortlist(body: string) {
  const [intro, details = ""] = body
    .slice(0, 600000)
    .replaceAll("\r", "")
    .split(/<details\b|^##\s+(?:What's Changed|Full changelog)/im, 2);
  const items = new Map<
    string,
    { text: string; score: number; category: number; urgent: boolean }
  >();
  function add(raw: string, featured: boolean) {
    if (!curated.test(raw)) return;
    const clean = raw
      .replace(curated, "")
      .replace(/\s+by @[\w.-]+ in https?:\/\/\S+.*$/i, "")
      .replace(/\[([^\]]{1,160})\]\([^)]+\)/g, "$1")
      .replace(/https?:\/\/\S+|<[^>]*>|[\p{Cc}\u202a-\u202e\u2066-\u2069]/gu, "")
      .replace(/[\x60_]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (
      clean.length < 8 ||
      clean.length > 430 ||
      /^(?:chore|test|ci|docs|refactor|deps|build|style|revert|bump|release)(?:\(|:|\b)/i.test(
        clean,
      )
    )
      return;
    const urgent = important.test(clean);
    const category = interest.findIndex((re) => re.test(clean));
    if (!urgent) {
      if (
        /\b(?:macos|darwin|ios|ipad|iphone|android|linux|ubuntu|homebrew|snapcraft|wayland)\b/i.test(
          clean,
        ) &&
        !interest[0].test(clean)
      )
        return;
      if (
        (!featured && category < 0) ||
        /\b(?:wrapped \d{4}|shareable card|dependencies|lockfile|test fixture|pnpm|snapshot tests?)\b/i.test(
          clean,
        )
      )
        return;
    }
    const score =
      (urgent ? 500 : 0) +
      (featured ? 100 : 0) +
      (category < 0 ? 0 : 60 - 7 * category) +
      (/\b(?:fix|feat|add|support)\b/i.test(clean) ? 2 : 0);
    const text = clean.replace(/^(?:fix|feat|perf)(?:\([^)]+\))?!?:\s*/i, "");
    const id = text.replace(/\W+/g, "").toLowerCase();
    if (!id || items.has(id)) return;
    items.set(id, { text, score, category, urgent });
  }
  for (const line of intro.split("\n")) add(line.trim(), true);
  for (const line of details.split("\n")) add(line.trim(), false);
  const ranked = [...items.values()].sort((a, b) => b.score - a.score);
  const selected: typeof ranked = [];
  for (const item of ranked) {
    if (!item.urgent && selected.some((other) => other.category === item.category && !other.urgent))
      continue;
    selected.push(item);
    if (selected.length === 5) break;
  }
  for (const item of ranked) {
    if (selected.length === 5) break;
    if (!selected.includes(item)) selected.push(item);
  }
  return selected.sort((a, b) => b.score - a.score).map((i) => i.text);
}
export function atomicJson(file: string, data: unknown) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = file + "." + randomUUID() + ".tmp";
  writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n", { flag: "wx", flush: true });
  renameSync(tmp, file);
}
export function post(root: string, data: Notice) {
  verify(releasePattern.test(data.version), "version de la fiche");
  const file = join(root, "etat", data.version + ".json");
  checkPath(root, file);
  const fresh = { ...data, updated: new Date().toISOString() };
  const report = join(root, "etat", data.version + ".html");
  checkPath(root, report);
  mkdirSync(dirname(report), { recursive: true });
  const tmp = report + "." + randomUUID() + ".tmp";
  writeFileSync(tmp, renderNotice(fresh), { flag: "wx", flush: true });
  renameSync(tmp, report);
  atomicJson(file, fresh);
}
function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
export function renderNotice(data: Notice) {
  const labels: Record<Phase, [string, string]> = {
    review: [
      "Les nouveautés à retenir",
      "La vérification de ton interface commencera avec le téléchargement de T3.",
    ],
    verify: [
      "Vérification de la mise à jour",
      "Le kit contrôle la signature de T3 Tools, l’empreinte officielle et les sources de cette version.",
    ],
    merge: [
      "Intégration des personnalisations",
      "Le kit réapplique tes modifications sur une copie des nouvelles sources de T3.",
    ],
    build: [
      "Préparation de l’interface",
      "Le kit reconstruit le client sur ton ordinateur. T3 reste disponible pendant la préparation.",
    ],
    test: [
      "Vérifications finales",
      "Le kit vérifie les fonctionnalités et le démarrage de l’application avec un profil vide.",
    ],
    ready: [
      "Ton interface est prête",
      "Tu peux installer la mise à jour depuis T3 Code. Le kit appliquera ta version personnalisée avant le redémarrage.",
    ],
    installed: [
      "Ton interface est à jour",
      "Les personnalisations ont été vérifiées et appliquées à cette version de T3 Code.",
    ],
    conflict: [
      "Des fichiers demandent une vérification",
      "T3 et tes personnalisations modifient les mêmes passages. Garde ta version actuelle pour conserver ton interface. Le bilan indique les fichiers à adapter.",
    ],
    failed: [
      "La préparation s’est arrêtée",
      "Relance la préparation depuis la mise à jour de T3 Code ou le sélecteur d’interface. Le kit conserve les versions validées.",
    ],
  };
  const causes: Record<string, string> = {
    internet: "La publication officielle est inaccessible. Vérifie la connexion et réessaie.",
    integrity:
      "La signature ou l’empreinte du fichier ne correspond pas à la publication attendue. Télécharge à nouveau la mise à jour depuis T3 Code.",
    space: "Libère au moins 9 Go sur le disque de l’application avant de réessayer.",
    sources: "Le code source correspondant à l’application signée n’a pas pu être vérifié.",
    tools:
      "Vérifie que Git et 7-Zip sont installés et que la connexion permet de récupérer les dépendances.",
    dependencies:
      "Les dépendances n’ont pas pu être installées. Vérifie la connexion et l’espace disque, puis relance la préparation.",
    lint: "Le contrôle du format, du code ou des types a échoué. Les fichiers installés sont inchangés.",
    compile:
      "La nouvelle interface n’a pas pu être compilée. Une adaptation du code peut être nécessaire.",
    tests: "Un test de compatibilité a échoué. La nouvelle interface n’a pas été activée.",
    compatibility:
      "La compilation ou les tests n’ont pas abouti. Une adaptation du code peut être nécessaire.",
    close:
      "T3 Code est resté ouvert. Aucune installation n’a commencé. Ferme les terminaux actifs et réessaie quand tu es prêt.",
    "setup-wait":
      "Windows n’a pas encore terminé l’installation. Laisse la fenêtre de configuration ouverte et évite de relancer T3 Code. Le bilan se mettra à jour à la fin.",
    relaunch:
      "La nouvelle version est en place. Le démarrage de T3 Code a échoué. Utilise Atelier.cmd pour le relancer.",
    activation:
      "Le redémarrage n’a pas permis de confirmer l’installation. Ferme T3 Code puis ouvre le sélecteur et choisis Personnalisée.",
    busy: "Une autre préparation est déjà en cours. Tu peux reprendre ton travail.",
  };
  const [title, description] =
    data.reason === "relaunch"
      ? ["Mise à jour installée", "Ouverture de T3 Code à vérifier."]
      : data.reason === "setup-wait"
        ? ["Installation en cours", "La configuration de Windows prend plus de temps que prévu."]
        : data.reason === "close"
          ? ["Mise à jour reportée", "Le bureau attendait la fermeture de T3 Code."]
          : labels[data.phase];
  const reason = causes[data.reason ?? ""] ?? "";
  const points = data.highlights
    .map((line) => {
      const lead = /^\*\*([^*]+)\*\* (.+)$/.exec(line);
      return (
        "<li>" +
        (lead
          ? "<strong>" + escapeHtml(lead[1]) + "</strong> " + escapeHtml(lead[2])
          : escapeHtml(line)) +
        "</li>"
      );
    })
    .join("");
  const files = (data.files ?? [])
    .map((name) => "<li><code>" + escapeHtml(name) + "</code></li>")
    .join("");
  const count =
    data.preserved > 0 && (data.phase === "installed" || data.phase === "ready")
      ? data.preserved + " fichiers contrôlés · Windows x64"
      : "Windows x64";
  const date = data.updated
    ? new Date(data.updated).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })
    : "";
  const news = points
    ? '<section><h2>Nouveautés utiles</h2><ul lang="en">' + points + "</ul></section>"
    : "";
  const extra = files
    ? '<section><h2>Fichiers à vérifier</h2><ul class="files">' + files + "</ul></section>"
    : "";
  const color = ["conflict", "failed"].includes(data.phase) ? "var(--warning)" : "var(--accent)";
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';base-uri 'none';form-action 'none'">
<title>T3 Code · ${data.version} · ${title}</title>
<style>
*{box-sizing:border-box}
:root{color-scheme:light dark;--paper:#f9fafb;--ink:#212832;--dim:#4d5b6b;--line:#d5dde5;--accent:#17598a;--warning:#994607;font:16px/1.53 "Segoe UI Variable Text","Segoe UI",sans-serif}
@media(prefers-color-scheme:dark){:root{--paper:#15171a;--ink:#e8edf3;--dim:#b3bdc9;--line:#353c43;--accent:#b1d5fc;--warning:#ffc98a}}
body{margin:0 auto;width:min(42rem,100% - 2.5rem);color:var(--ink);background:var(--paper);overflow-wrap:anywhere}
header,footer{display:flex;align-items:baseline;gap:.5rem 1rem;flex-wrap:wrap;justify-content:space-between;font-size:.875rem;color:var(--dim);padding:1.5rem 0;border-bottom:1px solid var(--line);font-variant-numeric:tabular-nums}
header b{font-size:1.05rem;color:var(--ink);letter-spacing:-.02em}
h1,h2{font-family:"Segoe UI Variable Display","Segoe UI",sans-serif;font-weight:600;letter-spacing:-.025em;line-height:1.18;text-wrap:balance}
h1{font-size:clamp(1.75rem,4vw,2.25rem);margin:2.5rem 0 .75rem}
h2{font-size:1.25rem;margin:0 0 1rem}
p{margin:.65rem 0;color:var(--dim)}
aside{font-size:.875rem;font-weight:600;color:${color};margin:1rem 0 2.25rem}section{border-top:1px solid var(--line);padding:1.75rem 0}
ul{padding:0;list-style:none;margin:0}li{margin:0 0 1.1rem;color:var(--dim)}li:last-child{margin:0}li strong{color:var(--ink);font-weight:600}
.files li{margin:.4rem 0}code{font:0.875rem/1.45 Consolas,monospace}
footer{border:0;border-top:1px solid var(--line);padding-bottom:2.5rem}a{color:var(--accent);text-underline-offset:4px}a:hover{text-decoration-thickness:2px}a:focus-visible{outline:2px solid currentColor;outline-offset:4px}
</style></head>
<body><header><b>T3 Code</b><span>Version ${data.version}</span></header>
<main><h1>${title}</h1><p>${description}</p>${reason ? "<p>" + reason + "</p>" : ""}<aside>${count}</aside>${extra}${news}</main>
<footer><span>${date}</span><a rel="noopener noreferrer" href="${releaseUrl(data.version)}">Notes complètes sur GitHub ↗</a></footer>
</body></html>`;
}
export function assetName(version: string) {
  verify(releasePattern.test(version), "version Windows stable requise");
  return "T3-Code-" + version + "-x64.exe";
}
export function releaseUrl(version: string) {
  verify(releasePattern.test(version), "version inconnue");
  return "https://github.com/" + upstream + "/releases/tag/v" + version;
}
export async function fetchRelease(version: string): Promise<Release> {
  const asset = assetName(version);
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(
        "https://api.github.com/repos/" + upstream + "/releases/tags/v" + version,
        {
          headers: { "User-Agent": "T3Code-Windows-Local", Accept: "application/vnd.github+json" },
          redirect: "error",
          signal: AbortSignal.timeout(24000),
        },
      );
      verify(response.ok, "notes officielles indisponibles");
      const data = (await response.json()) as {
        tag_name: string;
        draft: boolean;
        prerelease: boolean;
        body?: string;
        assets: { name: string; size: number; digest: string }[];
      };
      verify(
        data.tag_name === "v" + version && data.draft === false && data.prerelease === false,
        "publication non stable",
      );
      const releases = data.assets.filter((a) => a.name === asset);
      verify(
        releases.length === 1 &&
          /^sha256:[a-f0-9]{64}$/.test(releases[0].digest) &&
          Number.isSafeInteger(releases[0].size) &&
          releases[0].size > 1000000 &&
          releases[0].size < 2200000000,
        "empreinte officielle introuvable",
      );
      return {
        version,
        digest: releases[0].digest.slice(7),
        size: releases[0].size,
        highlights: shortlist(data.body ?? ""),
      };
    } catch {
      if (attempt >= 1) throw Error("T3/publication officielle indisponible");
      await wait(1800);
    }
  }
}
export async function shaFile(file: string) {
  const hash = createHash("sha256");
  for await (const part of createReadStream(file)) hash.update(part);
  return hash.digest("hex");
}
export function powershell(command: string, vars: Record<string, string> = {}, timeout = 35000) {
  const binary = join(
    process.env.SystemRoot!,
    "System32",
    "WindowsPowerShell",
    "v1.0",
    "powershell.exe",
  );
  return execFileSync(
    binary,
    [
      "-NoLogo",
      "-NonInteractive",
      "-NoProfile",
      "-Command",
      "$ErrorActionPreference='Stop';" + command,
    ],
    {
      windowsHide: true,
      env: { ...process.env, ...vars, PSModulePath: join(dirname(binary), "Modules") },
      stdio: ["ignore", "pipe", "ignore"],
      encoding: "utf8",
      timeout,
      maxBuffer: 16384,
    },
  ).trim();
}
export function verifyPublisher(path: string) {
  const code = powershell(
    "$s=Get-AuthenticodeSignature -LiteralPath $env:T3_CHECKED_FILE; if($s.Status -eq 'Valid' -and $s.SignerCertificate.Subject -match '^CN=T3 Tools Inc, O=T3 Tools Inc(?:,|$)'){'ok'}",
    { T3_CHECKED_FILE: path },
  );
  verify(code === "ok", "signature de T3 Tools invalide");
}
export async function validateInstaller(file: string, release: Release) {
  const stat = lstatSync(file);
  verify(
    stat.isFile() && stat.size === release.size && (await shaFile(file)) === release.digest,
    "installateur different de la publication",
  );
  verifyPublisher(file);
}
export async function downloadInstaller(dir: string, release: Release) {
  mkdirSync(dir, { recursive: true });
  const name = assetName(release.version);
  const file = join(dir, name);
  const response = await fetch(
    "https://github.com/" + upstream + "/releases/download/v" + release.version + "/" + name,
    { signal: AbortSignal.timeout(600000), redirect: "follow" },
  );
  verify(
    response.ok &&
      response.body &&
      [
        "release-assets.githubusercontent.com",
        "objects.githubusercontent.com",
        "github.com",
      ].includes(new URL(response.url).hostname) &&
      response.url.startsWith("https://"),
    "telechargement officiel indisponible",
  );
  let length = 0;
  await pipeline(
    Readable.fromWeb(response.body as Parameters<typeof Readable.fromWeb>[0]),
    async function* (source) {
      for await (const part of source) {
        length += part.length;
        verify(length <= release.size, "taille recue incorrecte");
        yield part;
      }
    },
    createWriteStream(file, { flags: "wx" }),
  );
  await validateInstaller(file, release);
  return file;
}
export function unpack(dir: string, installer: string) {
  const zip = join(process.env.ProgramFiles!, "7-Zip", "7z.exe");
  const inner = join(dir, "$PLUGINSDIR", "app-64.7z");
  const windows = join(dir, "windows");
  verify(!existsSync(windows) && !existsSync(inner), "dossier Windows occupe");
  mkdirSync(dir, { recursive: true });
  const extract = (file: string, out: string, selection: string[] = []) =>
    execFileSync(zip, ["x", "-bd", "-y", "-o" + out, file, ...selection], {
      cwd: dir,
      stdio: "ignore",
      windowsHide: true,
      timeout: 240000,
    });
  extract(installer, dir, ["$PLUGINSDIR\\app-64.7z"]);
  checkPath(dir, inner);
  verify(lstatSync(inner).isFile(), "archive Windows manquante");
  extract(inner, windows);
  checkPath(dir, join(windows, executable));
  verifyPublisher(join(windows, executable));
  return windows;
}
export function versionInfo(windows: string) {
  const app = join(windows, "resources", "app.asar");
  checkPath(windows, app);
  uncacheAll();
  const data = JSON.parse(extractFile(app, "package.json").toString("utf8"));
  verify(
    releasePattern.test(data.version) && /^[a-f0-9]{12,40}$/.test(data.t3codeCommitHash),
    "version officielle inconnue",
  );
  return { version: data.version as string, short: data.t3codeCommitHash as string };
}
