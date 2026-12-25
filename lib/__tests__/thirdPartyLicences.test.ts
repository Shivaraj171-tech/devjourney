// The site ships other people's work, and their licences ask for their notices to come along.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { PACKAGES, buildNotices, headerNotice } from "../../scripts/third-party-licences.mjs";

const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf-8"));

test("every package the site depends on is in the notices, or is known to stay out of the browser", () => {
  const buildOnly = ["js-yaml"];
  const missing = Object.keys(pkg.dependencies).filter((name) => !PACKAGES.includes(name) && !buildOnly.includes(name));
  assert.deepEqual(missing, [], "add these to PACKAGES in scripts/third-party-licences.mjs");
});

test("the notices hold each work's copyright line", () => {
  const text = buildNotices();
  for (const name of PACKAGES) assert.ok(text.includes(`\n${name} `), name);
  for (const owner of ["Microsoft", "Vercel", "Meta Platforms", "Copyright (c) 2026 Ryan", "Geologica", "Mozilla Public License 2.0"]) {
    assert.ok(text.includes(owner), owner);
  }
});

test("a ported file that loses its notice stops the build", () => {
  assert.throws(() => headerNotice("// Some helpers\nexport const a = 1;"), /copyright notice/);
});
