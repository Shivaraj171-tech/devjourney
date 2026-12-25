import math

from lab import viz

from learn.ask import practise
from learn.drive import drive
from learn.nearest import nearest
from learn.pairs import pairs
from learn.table import look, rosa

BOX = (0.5, 0.0)
SHOWN = drive(rosa, (0.0, 0.0), BOX, 50)
EXAMPLES = pairs({"box": BOX, "hands": SHOWN})
BESIDE = (0.0, 0.03)


def off(examples, start=BESIDE):
    """How far the copy is from Rosa's curve at most, once it had ten moments to come back (cm)."""
    way = drive(lambda seen: nearest(examples, seen), start, BOX, 50)
    return way, 100 * max(math.dist(a, b) for a, b in zip(way[10:], SHOWN[10:]))


def test_the_teacher_is_asked_about_every_place():
    asked = []

    def teacher(seen):
        asked.append(seen)
        return rosa(seen)

    got = practise(EXAMPLES, teacher, BESIDE, BOX, 50, 1)
    assert len(asked) == 51, f"the hand was at 51 places, the teacher was asked about {len(asked)}"
    assert asked[0] == look(BESIDE, BOX), "the first question is about the first place"
    assert len(got) == len(EXAMPLES) + 51


def test_old_examples_are_kept():
    got = practise(EXAMPLES, rosa, BESIDE, BOX, 50, 2)
    assert got[: len(EXAMPLES)] == EXAMPLES


def test_practice_helps():
    rounds = range(4)
    errors = [off(practise(EXAMPLES, rosa, BESIDE, BOX, 50, r))[1] for r in rounds]
    viz.chart("rounds", rounds, errors, label="largest error", x_label="rounds of practice", y_label="cm", title="How far beside Rosa's curve?")
    way, last = off(practise(EXAMPLES, rosa, BESIDE, BOX, 50, 3))
    viz.points("way", way + SHOWN, labels=[0] * 51 + [1] * 51, classes=("the copy", "Rosa"), x_label="m", y_label="m", title="After three rounds, seen from above")
    assert last < 0.5, f"{errors[0]:.1f} cm off before, {last:.1f} cm after three rounds"


def test_the_old_way_still_works():
    got = practise(EXAMPLES, rosa, BESIDE, BOX, 50, 3)
    assert off(got, (0.0, 0.0))[1] < 0.5
