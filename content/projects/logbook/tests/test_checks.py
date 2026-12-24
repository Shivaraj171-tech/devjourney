"""Checks for the logbook project."""

import logbook


def need(module, name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(module, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


DAY = [
    {"box": "bolts", "grams": 1200, "ok": True},
    {"box": "motor", "grams": 5000, "ok": False},
    {"box": "tape", "grams": 800, "ok": True},
]


def test_picked_counts_the_good_picks():
    picked = need(logbook, "picked")
    assert picked(DAY) == 2, f"expected 2 good picks, got {picked(DAY)}"
    assert picked([]) == 0, f"expected 0 for an empty log, got {picked([])}"


def test_total_kg_adds_only_what_was_lifted():
    total_kg = need(logbook, "total_kg")
    got = total_kg(DAY)
    assert got is not None and abs(got - 2.0) < 1e-9, f"expected 2.0 kg, got {got}"
    assert total_kg([]) == 0, f"expected 0 for an empty log, got {total_kg([])}"


def test_heaviest_names_the_box():
    heaviest = need(logbook, "heaviest")
    assert heaviest(DAY) == "bolts", f"expected bolts (the motor was never lifted), got {heaviest(DAY)}"
    assert heaviest(DAY[::-1]) == "bolts", f"expected bolts in any order, got {heaviest(DAY[::-1])}"


def test_heaviest_of_an_empty_day_is_none():
    heaviest = need(logbook, "heaviest")
    assert heaviest([]) is None, f"expected None, got {heaviest([])}"
    assert heaviest([DAY[1]]) is None, f"expected None when every pick failed, got {heaviest([DAY[1]])}"


def test_report_reads_well():
    report = need(logbook, "report")
    want = "Picks: 2 of 3\nLifted: 2.0 kg\nHeaviest: bolts"
    assert report(DAY) == want, f"expected {want!r}, got {report(DAY)!r}"
    want = "Picks: 0 of 0\nLifted: 0.0 kg\nHeaviest: none"
    assert report([]) == want, f"expected {want!r}, got {report([])!r}"
