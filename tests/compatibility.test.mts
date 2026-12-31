import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { clientCheckFailure } from "../src/build-client.mts";
import {
  allowed,
  applyMerge,
  baseline,
  isNewer,
  planMerge,
  type Inventory,
} from "../src/overlay.mts";
import { readChanges, revisions } from "../src/materialize.mts";
import { digest, merged } from "../src/switch.mts";
import { assetName, releaseUrl, renderNotice, shortlist } from "../src/win-release.mts";
import { wantsCustom } from "../src/update.mts";
import { recordChoice, remember } from "../src/update-store.mts";
import { fixture, home, put, runtime } from "./sandbox.mts";

test("the launcher and status respect a one-release opt-out separately from a global preference", () => {
  const store = fixture("official-choice");
  const release = "0.1.19";
  assert.equal(wantsCustom(store, release), true);
  recordChoice(store, release, "original");
  assert.equal(wantsCustom(store, release), false);
  assert.equal(wantsCustom(store, "0.1.20"), true);
  remember(store, "original", "0.1.18");
  assert.equal(wantsCustom(store, "0.1.20"), false);
  remember(store, "custom", "0.1.18");
  assert.equal(wantsCustom(store, release), false);
  remember(store, "custom", release);
  assert.equal(wantsCustom(store, release), true);
});

test("rejects prereleases, rollbacks and paths outside the customization", () => {
  assert.equal(isNewer("0.1.100", "0.1.99"), true);
  for (const s of ["0.1.19-rc.1", "v0.1.19", "0.1.018", "0.1.18", "0.1.17", "0.1.18/extra"])
    assert.equal(isNewer(s, "0.1.18"), false);
  assert.equal(assetName("0.1.18"), "T3-Code-0.1.18-x64.exe");
  assert.throws(() => releaseUrl("../other"));
  for (const path of [
    "apps/web/src/../x",
    "apps/web/src/NUL.ts",
    "apps/web/src/a:stream",
    "apps/web/src//page",
    "packages/server/index.ts",
    "app.config",
  ])
    assert.equal(allowed(path), false);
  assert.equal(allowed("apps/web/src/components/Test.tsx"), true);
});

test("both published editions list only unique, allowed paths and their patches have the declared hashes", () => {
  for (const id of revisions) {
    const { paths, info } = readChanges(join(runtime, "changes"), id);
    assert.ok(paths.length >= 140);
    assert.ok(paths.every(allowed));
    assert.equal(new Set(paths).size, paths.length);
    assert.equal(Object.keys(info.binaries).length, 2);
  }
});

test("ranks safety before convenience and removes irrelevant, duplicate or external material", () => {
  const text = shortlist(
    [
      "- Support clipboard history on Windows",
      "- Support clipboard history on Windows",
      "- Fix a startup issue on iOS",
      "- docs: update release page",
      "- Show linked [worktrees](https://example.org/details)",
      "## What's Changed",
      "- Fix critical data loss when reopening drafts",
      "- Fix sidebar navigation",
      "- Improve memory usage",
      "- Allow voice input",
    ].join("\n"),
  );
  assert.match(text[0], /critical data loss/);
  assert.equal(text.length, 5);
  assert.equal(new Set(text).size, 5);
  assert.doesNotMatch(text.join(" "), /https|iOS|docs:/);
  const html = renderNotice({
    version: "0.1.18",
    phase: "conflict",
    highlights: ["<em>Sample</em>"],
    files: ["a<b>.ts"],
    conflicts: 1,
    preserved: 0,
  });
  assert.doesNotMatch(html, /<em>Sample|a<b>/);
  assert.match(html, /&lt;em&gt;/);
});

const path = "apps/web/src/flow.ts";
function compare(name: string, original: string | null, personal: string, incoming: string | null) {
  const dir = join(home, name);
  const repo = join(dir, "fresh");
  put(join(repo, "index.txt"), "temporary");
  if (original !== null) put(join(dir, "original", path), original);
  put(join(dir, "personal", path), personal);
  if (incoming !== null) put(join(repo, path), incoming);
  const source: Inventory = {
    format: 1,
    version: "0.1.18",
    commit: baseline,
    files: [
      { path, original: original === null ? null : digest(original), personal: digest(personal) },
    ],
  };
  const result = planMerge(dir, repo, source);
  return { result, repo, file: join(repo, path) };
}

test("applies disjoint edits without losing new upstream lines", () => {
  const previous = "start\none\ntwo\nthree\nend\n";
  const { result, repo, file } = compare(
    "merge",
    previous,
    previous.replace("start", "custom"),
    previous.replace("end", "upstream"),
  );
  assert.equal(result.overlap, 1);
  assert.deepEqual(result.conflicts, []);
  applyMerge(repo, result);
  assert.equal(readFileSync(file, "utf8"), "custom\none\ntwo\nthree\nupstream\n");
});
test("stops a conflicting merge before writing any file", () => {
  for (const [name, old, next] of [
    ["overlap", "prior", "official"],
    ["removed", "prior", null],
    ["created", null, "other"],
  ] as const) {
    const { repo, result, file } = compare(name, old, "personal", next);
    assert.deepEqual(result.conflicts, [path]);
    assert.throws(() => applyMerge(repo, result));
    if (next === null) assert.equal(existsSync(file), false);
    else assert.equal(readFileSync(file, "utf8"), next);
  }
});
test("keeps upstream changes when a past customization was already adopted", () => {
  const adopted = compare("v2", "old", "converged", "converged");
  assert.equal(adopted.result.adopted, 1);
  const later = compare("v3", "converged", "converged", null);
  assert.equal(later.result.changes.size, 0);
  assert.deepEqual(later.result.conflicts, []);
});
test("leaves later user choices and unrelated settings in place", () => {
  const incoming = {
    confirmQuit: "different",
    threadDetailsItems: { scripts: true, memory: true },
    language: "fr",
    extra: 23,
  };
  assert.deepEqual(
    merged(
      "client-settings.json",
      incoming,
      { confirmQuit: "initial", threadDetailsItems: { scripts: true, memory: false } },
      { confirmQuit: "new", threadDetailsItems: { scripts: false, memory: false } },
    ),
    { ...incoming, threadDetailsItems: { scripts: false, memory: true } },
  );
});

test("applies panel animation only to defaults and restores the official value", () => {
  const file = "client-settings.json";
  const custom = { panelAnimationDurationMs: 200 };
  for (const original of [{}, { panelAnimationDurationMs: 0 }]) {
    const active = merged(file, { language: "en", ...original }, original, custom);
    assert.deepEqual(active, { language: "en", ...custom });
    assert.deepEqual(merged(file, active, custom, original), { language: "en", ...original });
    assert.deepEqual(merged(file, { panelAnimationDurationMs: 0 }, original, custom), custom);
    for (const value of [1, 180, 400, 1000, -1, null, false, "0", ""]) {
      const current = { panelAnimationDurationMs: value };
      assert.deepEqual(merged(file, current, custom, original), current);
      assert.deepEqual(merged(file, current, original, custom), current);
    }
    const disabled = { panelAnimationDurationMs: 0 };
    assert.deepEqual(merged(file, disabled, custom, original), disabled);
    assert.deepEqual(merged(file, {}, custom, original), {});
    assert.deepEqual(merged("settings.json", original, original, custom), original);
  }
  assert.deepEqual(merged(file, custom, custom, custom), custom);
});

test("recognizes missing modules even after a cascade of unrelated type errors", () => {
  assert.deepEqual(clientCheckFailure("TS2345\nTS2339\ntypescript(TS2307): missing dependency"), {
    reason: "TS2307",
    retry: true,
  });
  assert.equal(clientCheckFailure("TS2305: missing export").retry, true);
  assert.equal(clientCheckFailure("TS2688: type definition not found").retry, true);
});

test("halts on ordinary type failures and keeps diagnostic details out of the report", () => {
  assert.deepEqual(clientCheckFailure("TS2345: local file details"), {
    reason: "TS2345",
    retry: false,
  });
  assert.equal(clientCheckFailure("syntax error").retry, false);
  assert.equal(clientCheckFailure("TS23050: unrelated code").retry, false);
});
