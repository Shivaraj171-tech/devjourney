"""Tests for the step-by-step lesson check (scripts/validate_content.py check_lesson_yaml).

Run from the repo root:
    python3 -m unittest scripts/tests/test_lesson_yaml.py -v
"""

import sys
import tempfile
import textwrap
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT / "scripts"))

import validate_content as vc  # noqa: E402

GOOD = """\
warmup:
  questions:
    - prompt: "Q?"
      choices: ["a", "b"]
      answer: 0
      explain: "Because."
      review: s42-t04
steps:
  - id: one
    title: "First"
    body: "Text."
    builds_on:
      - ticket: s42-t04
        fact: "a fact"
    check: {prompt: "Q?", choices: ["a", "b"], answer: 1, explain: "Because."}
  - id: two
    title: "Second"
    body: "More."
    builds_on:
      - step: one
    check: {prompt: "Q?", choices: ["a", "b"], answer: 0, explain: "Because."}
"""


class LessonYamlTest(unittest.TestCase):
    def check(self, text, concept=True):
        with tempfile.TemporaryDirectory() as tmp:
            d = Path(tmp)
            (d / "lesson.yaml").write_text(textwrap.dedent(text), encoding="utf-8")
            if concept:
                (d / "concept.md").write_text("**Title**\n\nText.\n", encoding="utf-8")
            return vc.check_lesson_yaml(d), vc.lesson_ticket_links(d)

    def test_good_lesson_passes_and_lists_its_links(self):
        errors, links = self.check(GOOD)
        self.assertEqual(errors, [])
        self.assertEqual(sorted(links), ["s42-t04", "s42-t04"])

    def test_a_figure_must_be_one_that_exists(self):
        with_figure = GOOD.replace('    body: "More."\n', '    body: "More."\n    figure: %s\n')
        self.assertEqual(self.check(with_figure % "gimbal-lock")[0], [])
        self.assertTrue(any("isn't one of the figures" in e for e in self.check(with_figure % "nope")[0]))

    def test_needs_concept_md(self):
        errors, _ = self.check(GOOD, concept=False)
        self.assertTrue(any("concept.md" in e for e in errors))

    def test_step_can_only_build_on_an_earlier_step(self):
        errors, _ = self.check(GOOD.replace("- step: one", "- step: two"))
        self.assertTrue(any("isn't an earlier step" in e for e in errors))

    def test_bad_answer_index_and_missing_review(self):
        errors, _ = self.check(GOOD.replace("answer: 1,", "answer: 5,").replace("      review: s42-t04\n", ""))
        self.assertTrue(any("0-based index" in e for e in errors))
        self.assertTrue(any("'review'" in e for e in errors))

    def test_one_step_is_not_a_stepped_lesson(self):
        errors, _ = self.check(GOOD.split("  - id: two")[0])
        self.assertTrue(any("at least 2 steps" in e for e in errors))


if __name__ == "__main__":
    unittest.main()


class NoWarmupTest(LessonYamlTest):
    def test_lesson_without_warmup_passes(self):
        text = GOOD.split("steps:", 1)[1]
        errors, links = self.check("steps:" + text)
        self.assertEqual(errors, [])
        self.assertEqual(links, ["s42-t04"])

    def test_challenge_is_checked(self):
        ok = GOOD + 'challenge: {prompt: "Q?", choices: ["a", "b"], answer: 0, explain: "Because."}\n'
        self.assertEqual(self.check(ok)[0], [])
        bad = GOOD + 'challenge: {prompt: "Q?", choices: ["a", "b"], answer: 5, explain: "Because."}\n'
        self.assertTrue(any("challenge" in e for e in self.check(bad)[0]))

