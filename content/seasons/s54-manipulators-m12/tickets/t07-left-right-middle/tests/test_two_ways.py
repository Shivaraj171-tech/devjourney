import math

from lab import viz

from learn.drive import drive
from learn.pairs import pairs
from learn.two_ways import choose

BOX = (0.40, 0.0)
POST, RADIUS = (0.20, 0.0), 0.03


def round_the_post(side):
    """A curve past the post, then a rest at the box. side: 1 is left, -1 is right."""
    hands = [(0.01 * k, 0.10 * side * math.sin(math.pi * k / 40)) for k in range(41)]
    return {"box": BOX, "hands": hands + [BOX] * 6}


ROSA, SAM = round_the_post(1), round_the_post(-1)
BOTH = pairs(ROSA) + pairs(SAM)


def air(way):
    """The smallest gap between the hand and the post, in cm."""
    return 100 * (min(math.dist(p, POST) for p in way) - RADIUS)


def test_one_teacher():
    way = drive(lambda seen: choose(pairs(ROSA), seen), (0.0, 0.0), BOX, 80)
    assert air(way) > 4 and math.dist(way[-1], BOX) < 0.02


def test_two_teachers():
    way = drive(lambda seen: choose(BOTH, seen), (0.0, 0.0), BOX, 80)
    ring = [(POST[0] + RADIUS * math.cos(a / 4), POST[1] + RADIUS * math.sin(a / 4)) for a in range(26)]
    viz.points("way", way + ring, labels=[0] * len(way) + [1] * len(ring), classes=("the hand", "the post"), x_label="m", y_label="m", title="Seen from above")
    assert air(way) > 4, f"the hand goes {-air(way):.0f} cm deep into the post" if air(way) < 0 else f"only {air(way):.1f} cm of air"
    assert math.dist(way[-1], BOX) < 0.02, "it should still end at the box"


def test_the_most_similar_example_leads():
    examples = [((1.0, 0.0), (0.0, -0.01)), ((1.1, 0.0), (0.0, 0.01)), ((1.2, 0.0), (0.0, 0.01)), ((1.3, 0.0), (0.0, 0.01))]
    got = choose(examples, (1.0, 0.0))
    assert got[1] < 0, f"three go left, but the most similar one goes right: got {got}"


def test_steps_that_agree_are_still_averaged():
    examples = [((1.0, 0.0), (0.010, 0.002)), ((1.1, 0.0), (0.010, -0.002)), ((1.2, 0.0), (0.010, 0.002)), ((1.3, 0.0), (0.010, -0.002))]
    got = choose(examples, (1.0, 0.0))
    assert abs(got[1]) < 1e-9 and math.isclose(got[0], 0.01), f"the trembling should cancel, got {got}"


def test_at_rest():
    assert choose([((1.0, 0.0), (0.0, 0.0)), ((1.1, 0.0), (0.01, 0.0))], (1.0, 0.0), k=2) is not None
