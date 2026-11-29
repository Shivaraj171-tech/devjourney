// Concept slugs and labels (lib/content/concepts.ts), and the rename of the s43 two-link
// Jacobian from "analytic-jacobian" to "hand-derived-jacobian" ("analytical Jacobian" is
// kept for the Euler-rate J_A). Saves store progress by ticket id and warm-up id, never by
// concept slug, so an old save needs no migration: the profile reads concepts from the
// content at build time. These tests pin both facts.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { conceptLabel } from "../content/concepts.ts";
import { buildProfile, type ProfileContent } from "../game/profile.ts";

const SEASONS = join(process.cwd(), "content", "seasons");

function ticketYamls(): { path: string; text: string }[] {
  const out: { path: string; text: string }[] = [];
  for (const season of readdirSync(SEASONS)) {
    const tickets = join(SEASONS, season, "tickets");
    if (!existsSync(tickets)) continue;
    for (const t of readdirSync(tickets)) {
      const path = join(tickets, t, "ticket.yaml");
      if (existsSync(path)) out.push({ path, text: readFileSync(path, "utf8") });
    }
  }
  return out;
}

test("the two-link Jacobian concept is 'Jacobian by hand'", () => {
  assert.equal(conceptLabel("hand-derived-jacobian"), "Jacobian by hand");
  // The old slug has no label of its own any more (it would only be tidied).
  assert.equal(conceptLabel("analytic-jacobian"), "Analytic jacobian");
});

test("no ticket uses the old slug; s43 t02, t03, t06 and t10 use the new one", () => {
  const all = ticketYamls();
  assert.ok(all.length > 50);
  for (const { path, text } of all) assert.ok(!text.includes("analytic-jacobian"), `${path} still says analytic-jacobian`);
  const s43 = all.filter((y) => y.path.includes("s43-manipulators-m3"));
  for (const t of ["t02-", "t03-", "t06-", "t10-"]) {
    const y = s43.find((x) => x.path.includes(`/${t}`));
    assert.ok(y && y.text.includes("hand-derived-jacobian"), `${t} should list hand-derived-jacobian`);
  }
  const t02 = s43.find((x) => x.path.includes("/t02-"))!;
  assert.match(t02.text, /^new_concept: hand-derived-jacobian$/m);
});

test("a save made before the rename lands on the new slug without a migration", () => {
  // Progress is keyed by ticket id; the concept comes from today's content.
  const content: ProfileContent = {
    tickets: [
      {
        id: "s43-t02",
        number: 2,
        title: "The two-link Jacobian",
        seasonTitle: "Manipulators · Module 3: Velocity kinematics",
        concept: "hand-derived-jacobian",
        concepts: ["velocity-kinematics", "hand-derived-jacobian"],
        type: "bug",
        bounty: false,
        final: false,
        hasLesson: true,
        formats: [],
        boundaryChecks: [],
        requires: null,
      },
    ],
    warmups: [],
  };
  const oldSave = {
    "s43-t02": {
      runs: 1,
      hintsUsed: 0,
      solved: true,
      solvedAt: "2026-11-20T12:30:00",
      quizFirstPick: [0, 1],
      quizDone: true,
      quizFirstTryCorrect: 2,
    },
  };
  const profile = buildProfile({ tickets: oldSave, warmupLog: [], content, today: "2026-11-21" });
  const keys = profile.concepts.map((c) => c.concept);
  assert.ok(keys.includes("hand-derived-jacobian"), keys.join(","));
  assert.ok(!keys.includes("analytic-jacobian"));
  assert.equal(profile.concepts.find((c) => c.concept === "hand-derived-jacobian")!.label, "Jacobian by hand");
});
