import math

from lab import viz

from learn.nearest import nearest
from learn.pairs import pairs
from learn.split import split

HABIT = [0.5, -1.0, 1.0, -0.1, 0.2]  # Rosa never moves the same way twice


def recording(n):
    """Up to a box 30 cm away, in 60 small steps, on a curve of her own."""
    hands = [(0.005 * k, 0.1 * HABIT[n] * math.sin(math.pi * k / 60)) for k in range(61)]
    return {"box": (0.30, 0.0), "hands": hands}


ALL = [recording(n) for n in range(5)]


def error(learn, test):
    """The average error of the copy's steps, in millimetres."""
    return 1000 * sum(math.dist(nearest(learn, seen), step) for seen, step in test) / len(test)


def test_nothing_is_lost():
    learn, test = split(ALL)
    assert len(learn) + len(test) == 300 and len(test) == 60, f"{len(learn)} to learn from, {len(test)} to test with"


def test_no_recording_is_on_both_sides():
    learn, test = split(ALL)
    torn = [n for n, r in enumerate(ALL) if any(e in learn for e in pairs(r)[1:-1]) and any(e in test for e in pairs(r)[1:-1])]
    assert not torn, f"{len(torn)} of 5 recordings are partly in both lists"


def test_the_test_is_as_hard_as_a_new_day():
    learn, test = split(ALL)
    new_day = pairs({"box": (0.30, 0.0), "hands": [(0.005 * k, -0.04 * math.sin(math.pi * k / 60)) for k in range(61)]})
    said, real = error(learn, test), error(learn, new_day)
    viz.chart("error", [0, 1], [said, said], label="what the test says", x_label="", y_label="mm", title="Average error of a step")
    viz.chart("error", [0, 1], [real, real], label="on a new day")
    assert said > 0.8 * real, f"the test says {said:.2f} mm, and on a new day it is {real:.2f} mm"


def test_another_share():
    learn, test = split(ALL, every=2)
    assert len(test) == 180 and len(learn) == 120, "recordings 0, 2 and 4 go into the test"
