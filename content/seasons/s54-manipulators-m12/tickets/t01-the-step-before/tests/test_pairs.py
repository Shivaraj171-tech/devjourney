import math

from lab import viz

from learn.pairs import pairs
from learn.table import look, move

BOX = (0.30, 0.0)
# Two centimetres per moment, then the hand rests at the box.
SHOWN = {"box": BOX, "hands": [(0.02 * k, 0.0) for k in range(16)] + [BOX] * 3}


def near(a, b):
    return math.dist(a, b) < 1e-9


def copy(examples, start, moments):
    """Look up the best fitting example and do the same, again and again."""
    way = [start]
    for _ in range(moments):
        seen = look(way[-1], BOX)
        step = min(examples, key=lambda e: math.dist(e[0], seen))[1]
        way.append(move(way[-1], step))
    return way


def test_one_example_per_moment():
    assert len(pairs(SHOWN)) == len(SHOWN["hands"]) - 1, "the last moment has no next step, all others do"


def test_what_was_seen_goes_with_the_step_after_it():
    got = pairs({"box": (1.0, 1.0), "hands": [(0.0, 0.0), (0.1, 0.0), (0.1, 0.3)]})
    assert near(got[0][0], (1.0, 1.0)), f"the first example starts at the first place, got {got[0][0]}"
    assert near(got[0][1], (0.1, 0.0)) and near(got[1][1], (0.0, 0.3)), f"got the steps {[s for _, s in got]}"


def test_at_the_box_the_hand_rests():
    at_box = [step for seen, step in pairs(SHOWN) if near(seen, (0.0, 0.0))]
    assert all(near(step, (0.0, 0.0)) for step in at_box), f"at the box the shown steps are {at_box}"


def test_the_copy_stops_at_the_box():
    way = copy(pairs(SHOWN), (0.0, 0.0), 22)
    viz.chart("way", range(len(way)), [x * 100 for x, _ in way], label="the copy", hline=30, x_label="moment", y_label="cm", title="The line is the box")
    viz.chart("way", range(19), [x * 100 for x, _ in SHOWN["hands"]], label="Rosa")
    assert near(way[-1], BOX), f"the copy ends {(way[-1][0] - 0.30) * 100:.0f} cm behind the box"
