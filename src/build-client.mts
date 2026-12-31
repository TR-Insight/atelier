import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  readFileSync,
  renameSync,
  mkdirSync,
  realpathSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { relative, join } from "node:path";
import { randomUUID } from "node:crypto";
import { isolatedEnvironment, type Inventory } from "./overlay.mts";
import { asars, checkPath, cloneFile, executable, fileHash, verify } from "./switch.mts";

export function clientCheckFailure(message: string) {
  const moduleError = message.match(/\bTS(?:2305|2307|2688)\b/i)?.[0].toUpperCase();
  if (moduleError) return { reason: moduleError, retry: true };
  if (/cannot find module|failed to load|cannot resolve|could not resolve/i.test(message))
    return { reason: "résolution de module", retry: true };
  if (/panic|thread .*panicked/i.test(message)) return { reason: "arrêt du moteur", retry: true };
  return {
    reason: message.match(/\bTS\d{4,5}\b/i)?.[0].toUpperCase() ?? "échec du contrôle",
    retry: false,
  };
}

export function compileClient(
  repo: string,
  home: string,
  source: Inventory,
  pnpm: string,
  phase: () => void,
  diagnostic?: (stage: string, output: string) => void,
) {
  const env = { ...isolatedEnvironment(home), PNPM_CONFIG_VIRTUAL_STORE_DIR_MAX_LENGTH: "32" };
  env.PATH = [
    join(repo, "node_modules", ".bin"),
    join(repo, "apps", "web", "node_modules", ".bin"),
    env.PATH,
  ].join(";");
  const vp = join(repo, "node_modules", "vite-plus", "bin", "vp");
  const check = join(repo, "node_modules", "@effect", "tsgo", "dist", "effect-tsgo.cjs");
  const web = join(repo, "apps", "web");
  const run = (cmd: string, args: string[], label: string, cwd = repo, timeout = 420000) => {
    const invoke = () =>
      spawnSync(cmd, args, {
        env,
        cwd,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        windowsHide: true,
        maxBuffer: 16000000,
        timeout,
      });
    let result = invoke();
    if (label === "lint et types") {
      for (let attempt = 1; result.error || result.status !== 0; attempt++) {
        const info = result.error
          ? {
              reason:
                (result.error as NodeJS.ErrnoException).code === "ETIMEDOUT"
                  ? "délai dépassé"
                  : "lancement impossible",
              retry: false,
            }
          : clientCheckFailure((result.stdout ?? "") + (result.stderr ?? ""));
        if (!info.retry || attempt >= 3) {
          console.warn("Contrôle interrompu (" + info.reason + ").");
          break;
        }
        console.warn(
          "Nouvel essai du contrôle complet (" + info.reason + ", " + (attempt + 1) + "/3).",
        );
        result = invoke();
      }
    }
    verify(
      !result.error && result.status === 0,
      "echec " + (label === "format" ? "lint et types" : label),
    );
    if (diagnostic && label !== "format")
      diagnostic(label, (result.stdout ?? "") + (result.stderr ?? ""));
  };
  run(
    pnpm,
    [
      "install",
      "--frozen-lockfile",
      "--ignore-scripts",
      "--filter",
      ".",
      "--filter",
      "@t3tools/web...",
      "--filter",
      "./oxlint-plugin-t3code",
      "--filter",
      "t3...",
    ],
    "dependances",
    repo,
    1200000,
  );
  const files = source.files
    .map((f) => f.path)
    .filter((path) => /\.tsx?$/.test(path) && existsSync(join(repo, path)));
  const tests = files.filter((path) => /\.test\.tsx?$/.test(path) && !path.includes(".browser."));
  verify(
    files.length > 30 && tests.length >= 6 && existsSync(vp) && existsSync(check),
    "configuration du client modifiee",
  );
  const config = join(repo, "vite.config.ts");
  const content = readFileSync(config, "utf8");
  const plugin = '"@shadcn/lint"';
  let changed = content;
  if (content.includes(plugin)) {
    const loaded = createRequire(join(repo, "package.json")).resolve("@shadcn/lint");
    const path = realpathSync(loaded);
    checkPath(join(repo, "node_modules"), path);
    const local = relative(repo, path).replaceAll("\\", "/");
    verify(
      local.startsWith("node_modules/") && local.includes("@shadcn/lint/"),
      "module de controle non reconnu",
    );
    changed = content.replace(plugin, JSON.stringify("./" + local));
    writeFileSync(config, changed);
  }
  try {
    run(process.execPath, [vp, "fmt", "--check", ...files], "format");
    run(
      process.execPath,
      [
        check,
        "--tsrs-lint=latest",
        "vp",
        "lint",
        "--type-check",
        "--type-aware",
        "--threads=1",
        "--deny-warnings",
        ...files,
      ],
      "lint et types",
    );
  } finally {
    if (changed !== content) {
      verify(
        readFileSync(config, "utf8") === changed,
        "configuration modifiee pendant la verification",
      );
      writeFileSync(config, content);
    }
  }
  run(process.execPath, [vp, "build"], "compilation", web);
  verify(statSync(join(web, "dist", "index.html")).size > 256, "compilation incomplete");
  phase();
  run(
    process.execPath,
    [vp, "test", "run", ...tests, "--maxWorkers=1", "--no-file-parallelism"],
    "tests",
  );
  return { files: files.length, tests: tests.length };
}

export function smoke(windows: string, resources: string, dir: string) {
  const home = join(dir, "profil-vide");
  const backups = join(dir, "avant-essai");
  const env = isolatedEnvironment(home);
  const id = randomUUID();
  const result = join(home, "controle-" + id + ".json");
  const program = join(windows, executable);
  checkPath(dir, program);
  checkPath(dir, home);
  verify(!existsSync(result) && !existsSync(join(home, ".t3")), "profil de verification non vide");
  for (const name of ["Sandbox", "Desktop", "Documents"])
    mkdirSync(join(home, name), { recursive: true });
  const userdata = join(home, ".t3", "userdata");
  mkdirSync(userdata, { recursive: true });
  writeFileSync(join(userdata, "cli-command-first-launch"), "", { flag: "wx" });
  mkdirSync(backups);
  function transfer(from: string, to: string) {
    checkPath(dir, from);
    checkPath(dir, to);
    verify(!existsSync(to), "destination du test occupee");
    const lock = new Int32Array(new SharedArrayBuffer(4));
    for (let i = 0; ; i++) {
      try {
        renameSync(from, to);
        return;
      } catch (e) {
        if (
          i >= 100 ||
          !["EBUSY", "EPERM", "EACCES"].includes((e as NodeJS.ErrnoException).code ?? "")
        )
          throw e;
        Atomics.wait(lock, 0, 0, 200);
      }
    }
  }
  const rollback: (() => void)[] = [];
  try {
    for (const name of asars) {
      const backup = join(backups, name);
      const target = join(windows, "resources", name);
      const source = join(resources, name);
      checkPath(dir, source);
      checkPath(dir, target);
      transfer(target, backup);
      rollback.push(() => transfer(backup, target));
      cloneFile(source, target);
      rollback.push(() => transfer(target, join(backups, "valide-" + name)));
      verify(fileHash(source) === fileHash(target), "archive de test invalide");
    }
    const test = spawnSync(
      program,
      ["--user-data-dir=" + join(home, "AppData", "Roaming", "t3code-v2")],
      {
        cwd: join(home, "Sandbox"),
        env: {
          ...env,
          T3CODE_HOME: join(home, ".t3"),
          CODEX_HOME: join(home, ".codex"),
          CLAUDE_CONFIG_DIR: join(home, ".claude"),
          T3CODE_DISABLE_AUTO_UPDATE: "true",
          T3CODE_DESKTOP_APP_USER_MODEL_ID: "t3code.verification." + id,
          T3_LOCAL_PROBE: id,
        },
        stdio: "ignore",
        windowsHide: true,
        timeout: 105000,
      },
    );
    verify(
      test.status === 0 &&
        !test.error &&
        !existsSync(join(userdata, "cli-command-path-entry")) &&
        existsSync(result) &&
        readFileSync(result, "utf8") === id,
      "demarrage de controle incomplet",
    );
  } finally {
    for (const action of rollback.reverse()) action();
  }
}
