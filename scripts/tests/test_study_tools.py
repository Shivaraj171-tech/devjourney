"""Tests for the exam room's flashcard decks and listen-along episodes in the content validator.

Run from the repo root:
    python3 -m unittest discover -s scripts/tests -v
"""

import sys
import tempfile
import textwrap
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import validate_content as vc  # noqa: E402

IDS = {"s49-t01", "s49-t02"}


def card(i, checked=False):
    extra = "\n    checked: true" if checked else ""
    return f"  - id: c{i}\n    ticket: s49-t01\n    front: Question {i}?\n    back: Answer {i}.{extra}\n"


def deck(cards, verify=None):
    text = "id: deck\ntitle: Deck\nintro: Cards.\ncards:\n" + "".join(cards)
    if verify is not None:
        text += "verify: |\n" + textwrap.indent(verify, "  ")
    return text


class FlashcardTests(unittest.TestCase):
    def check(self, text):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "deck.yaml"
            p.write_text(text, encoding="utf-8")
            return vc.check_flashcards(p, IDS)

    def test_a_good_deck_passes(self):
        self.assertEqual(self.check(deck([card(i) for i in range(5)] + [card(9, True)], "assert 2 + 2 == 4\nchecked = ['c9']\n")), [])

    def test_a_checked_card_that_verify_skips_fails(self):
        errs = self.check(deck([card(i, i == 0) for i in range(5)], "checked = []\n"))
        self.assertTrue(any("doesn't check" in e for e in errs), errs)

    def test_a_failing_verify_fails(self):
        errs = self.check(deck([card(i, i == 0) for i in range(5)], "assert 1 == 2\nchecked = ['c0']\n"))
        self.assertTrue(any("verify failed" in e for e in errs), errs)

    def test_unknown_ticket_and_duplicate_ids_fail(self):
        text = deck([card(1), card(1)] + [card(i) for i in range(2, 5)]).replace("ticket: s49-t01", "ticket: s99-t01", 1)
        errs = self.check(text)
        self.assertTrue(any("not a known ticket" in e for e in errs), errs)
        self.assertTrue(any("unique" in e for e in errs), errs)


def show(say, who="Maya", n=6):
    lines = "".join(f"      - who: {who}\n        say: \"{say}\"\n" for _ in range(n))
    return f"id: show\ntitle: Show\nintro: Episodes.\nvoices: [Maya, Dev]\nepisodes:\n  - id: e1\n    ticket: s49-t01\n    title: One\n    lines:\n{lines}"


class PodcastTests(unittest.TestCase):
    def check(self, text):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "show.yaml"
            p.write_text(text, encoding="utf-8")
            return vc.check_podcast(p, IDS)

    def test_plain_words_pass(self):
        self.assertEqual(self.check(show("Theta dot is the rate, about zero point four.")), [])

    def test_symbols_fail_because_they_are_read_aloud(self):
        errs = self.check(show("ω = B θ̇"))
        self.assertTrue(any("can't be read aloud" in e for e in errs), errs)

    def test_unknown_host_fails(self):
        errs = self.check(show("Hello.", who="Sam"))
        self.assertTrue(any("'who' must be one of" in e for e in errs), errs)


if __name__ == "__main__":
    unittest.main()


def sheet(marks=3, rubric=((2, "K"), (1, "P")), checked="['q1']", verify_extra=""):
    lines = "".join(f"      - {{text: {t}, marks: {m}}}\n" for m, t in rubric)
    return (
        "id: sheet\ntitle: Sheet\nintro: Derive.\nquestions:\n"
        f"  - id: q1\n    ticket: s49-t01\n    title: One\n    marks: {marks}\n    problem: Derive it.\n"
        f"    rubric:\n{lines}    answer: Like this.\n    checked: true\n"
        f"verify: |\n  {verify_extra}checked = {checked}\n"
    )


class DerivationTests(unittest.TestCase):
    def check(self, text):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "sheet.yaml"
            p.write_text(text, encoding="utf-8")
            return vc.check_derivations(p, IDS)

    def test_a_good_sheet_passes(self):
        self.assertEqual(self.check(sheet()), [])

    def test_marks_must_equal_the_rubric(self):
        errs = self.check(sheet(marks=5))
        self.assertTrue(any("rubric's total" in e for e in errs), errs)

    def test_every_question_must_be_verified(self):
        errs = self.check(sheet(checked="[]"))
        self.assertTrue(any("doesn't check" in e for e in errs), errs)

    def test_a_failing_verify_fails(self):
        errs = self.check(sheet(verify_extra="assert 1 == 2\n  "))
        self.assertTrue(any("verify failed" in e for e in errs), errs)


class Explore2RFigureTests(unittest.TestCase):
    """The hands-on 2R arm (kind: explore2r) in walkthrough figures."""

    def test_good_item_passes(self):
        fig = {"kind": "explore2r", "title": "Move the arm", "lengths": [0.5, 0.4], "start": [0.52, 1.05], "speed": 0.5}
        self.assertEqual(vc._check_figures("w", [fig]), [])

    def test_bad_lengths_start_and_speed_are_named(self):
        errs = vc._check_figures("w", [{"kind": "explore2r", "title": "t", "lengths": [0.5, 0], "start": [1], "speed": 5}])
        self.assertTrue(any("two positive link lengths" in e for e in errs), errs)
        self.assertTrue(any("'start'" in e for e in errs), errs)
        self.assertTrue(any("'speed'" in e for e in errs), errs)
