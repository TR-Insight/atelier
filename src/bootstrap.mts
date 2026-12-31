import { execFileSync, spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { existsSync, mkdirSync, readFileSync, statfsSync } from "node:fs";
import {
  cloneFile,
  createWork,
  recycleWork,
  production,
  report,
  checkPath,
  ensureClosed,
  executable,
  verify,
} from "./switch.mts";
import { isolatedEnvironment } from "./overlay.mts";
import { binaryFile, commands, runtime } from "./components.mts";

function secureDirectory(folder: string) {
  const ps = join(
    process.env.SystemRoot!,
    "System32",
    "WindowsPowerShell",
    "v1.0",
    "powershell.exe",
  );
  const script = [
    "$ErrorActionPreference='Stop'",
    "$acl=New-Object System.Security.AccessControl.DirectorySecurity",
    "$acl.SetAccessRuleProtection($true,$false)",
    "$owner=[System.Security.Principal.WindowsIdentity]::GetCurrent().User",
    "$acl.SetOwner($owner)",
    "foreach($sid in @($owner,[System.Security.Principal.SecurityIdentifier]::new('S-1-5-18'),[System.Security.Principal.SecurityIdentifier]::new('S-1-5-32-544'))){$acl.AddAccessRule([System.Security.AccessControl.FileSystemAccessRule]::new($sid,'FullControl','ContainerInherit,ObjectInherit','None','Allow'))}",
    "Set-Acl -LiteralPath $env:ATELIER_DIRECTORY -AclObject $acl",
    "if(!(Get-Acl -LiteralPath $env:ATELIER_DIRECTORY).AreAccessRulesProtected){throw 'permissions'}",
  ].join("; ");
  execFileSync(ps, ["-NoLogo", "-NoProfile", "-NonInteractive", "-Command", script], {
    env: { ...process.env, ATELIER_DIRECTORY: folder, PSModulePath: join(dirname(ps), "Modules") },
    windowsHide: true,
    stdio: "ignore",
    timeout: 30000,
  });
}
function baseEnvironment() {
  const env = { ...process.env };
  for (const name of Object.keys(env)) {
    if (
      /^(?:NODE_|ELECTRON_|NPM_|GIT_|T3_LOCAL_PROBE|CLAUDE_|CODEX_|GITHUB_|GH_|OPENAI_|ANTHROPIC_)/i.test(
        name,
      )
    )
      delete env[name];
  }
  return env;
}
export function bootstrap() {
  verify(process.platform === "win32" && process.arch === "x64", "Windows x64 requis");
  const [major, minor] = process.versions.node.split(".").map(Number);
  verify(major > 22 || (major === 22 && minor >= 18), "Node 22 18 ou plus recent requis");
  const npm = join(dirname(process.execPath), "node_modules", "npm", "bin", "npm-cli.js");
  verify(existsSync(npm), "installez Node avec npm");
  const layout = production();
  checkPath(layout.home, join(layout.program, executable));
  verify(
    existsSync(join(layout.program, executable)),
    "installation Windows de T3 Code introuvable",
  );
  checkPath(layout.home, join(layout.preferences, "environment-id"));
  verify(
    existsSync(join(layout.preferences, "environment-id")),
    "ouvrez T3 Code une premiere fois puis fermez le",
  );
  ensureClosed(layout);
  for (const [name, path] of [
    ["Git", "Git/cmd/git.exe"],
    ["7 Zip", "7-Zip/7z.exe"],
  ]) {
    verify(existsSync(join(process.env.ProgramFiles!, path)), name + " requis dans Program Files");
  }
  const root = dirname(layout.vault);
  checkPath(layout.home, root);
  const stats = statfsSync(dirname(root));
  verify(stats.bavail * stats.bsize >= 11 * 1024 ** 3, "liberez au moins 11 Go avant installation");
  if (!existsSync(root)) {
    mkdirSync(root);
    secureDirectory(root);
  }
  const permissions = [
    "$ErrorActionPreference='Stop'",
    "$acl=Get-Acl -LiteralPath $env:ATELIER_DIRECTORY",
    "$sid=[System.Security.Principal.SecurityIdentifier]",
    "$allowed=@([System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value,'S-1-5-18','S-1-5-32-544')",
    "if(!$acl.AreAccessRulesProtected -or $allowed -notcontains $acl.GetOwner($sid).Value){throw 'permissions'}",
    "foreach($r in $acl.GetAccessRules($true,$true,$sid)){if($r.AccessControlType -eq 'Allow' -and $allowed -notcontains $r.IdentityReference.Value){throw 'permissions'}}",
  ].join("; ");
  const ps = join(
    process.env.SystemRoot!,
    "System32",
    "WindowsPowerShell",
    "v1.0",
    "powershell.exe",
  );
  const check = spawnSync(
    ps,
    ["-NoLogo", "-NonInteractive", "-NoProfile", "-Command", permissions],
    {
      env: {
        ...baseEnvironment(),
        ATELIER_DIRECTORY: root,
        PSModulePath: join(dirname(ps), "Modules"),
      },
      windowsHide: true,
      stdio: "ignore",
      timeout: 30000,
    },
  );
  verify(!check.error && check.status === 0, "acces trop large au dossier Atelier");
  const { dir } = createWork(layout, true);
  try {
    prepareInstaller(dir, npm);
  } finally {
    try {
      recycleWork(root, dir);
    } catch {
      console.warn(
        "Un dossier temporaire reste dans le répertoire de travail. Voir docs/depannage.md.",
      );
    }
  }
}
function prepareInstaller(folder: string, npm: string) {
  secureDirectory(folder);
  const directory = join(folder, "kit");
  const original = resolve(import.meta.dirname, "..");
  const files = [
    "package.json",
    "package-lock.json",
    ...commands,
    ...["base", "compatibilite"].flatMap((id) => [
      "changes/" + id + ".json",
      "changes/" + id + ".patch",
    ]),
    ...[
      ...runtime,
      "components.mts",
      "materialize.mts",
      "install-kit.mts",
      "preset.mts",
      "upgrade.mts",
      "install.mts",
    ].map((f) => "src/" + f),
  ];
  for (const file of files) {
    checkPath(original, join(original, file));
    cloneFile(join(original, file), join(directory, file));
  }
  const lock = JSON.parse(readFileSync(join(directory, "package-lock.json"), "utf8"));
  for (const [name, pkg] of Object.entries(lock.packages) as [
    string,
    { resolved: string; integrity: string },
  ][]) {
    if (!name) continue;
    verify(
      name.startsWith("node_modules/") &&
        new URL(pkg.resolved).origin === "https://registry.npmjs.org" &&
        /^sha512-[\w+/]+=*$/.test(pkg.integrity),
      "source npm inattendue",
    );
  }
  console.log("1/5 · Installation des outils vérifiés");
  const env = isolatedEnvironment(join(folder, "npm"));
  env.PATH = [dirname(process.execPath), env.PATH].join(";");
  const install = spawnSync(
    process.execPath,
    [
      npm,
      "ci",
      "--ignore-scripts",
      "--no-audit",
      "--no-fund",
      "--omit=dev",
      "--registry=https://registry.npmjs.org/",
    ],
    { env, cwd: directory, stdio: "ignore", windowsHide: true, timeout: 600000 },
  );
  verify(!install.error && install.status === 0, "echec npm - verifiez la connexion");
  const node = binaryFile(directory, "node.exe");
  binaryFile(directory, "pnpm.exe");
  const result = spawnSync(node, ["--no-warnings", join(directory, "src", "install.mts")], {
    env: baseEnvironment(),
    cwd: directory,
    stdio: "inherit",
    windowsHide: true,
  });
  verify(!result.error && result.status === 0, "activation interrompue");
}

if (import.meta.main)
  try {
    bootstrap();
  } catch (error) {
    report(error);
  }
