import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { mistakeUrl } from "../repo.ts";

test("the report link names a form that exists and fills in a field it has", () => {
  const url = new URL(mistakeUrl("/ticket/s41-t03/"));
  const form = new URL(`../../.github/ISSUE_TEMPLATE/${url.searchParams.get("template")}`, import.meta.url);
  assert.ok(existsSync(form));
  assert.match(readFileSync(form, "utf-8"), /^ {4}id: page$/m);
  assert.equal(url.searchParams.get("page"), "/ticket/s41-t03/");
});
