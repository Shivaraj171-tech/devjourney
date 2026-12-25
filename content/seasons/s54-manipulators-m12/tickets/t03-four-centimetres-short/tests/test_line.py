import math

from lab import viz

from learn.line import fit, fit_line, follow
from learn.pairs import pairs
from learn.table import look, move

GAP = 0.04  # Rosa stops this far before the middle of the box


def shown(start, box=(0.0, 0.0), moments=30):
    """She covers a fifth of what is left at every moment, sideways and forwards."""
    hands = [start]
    for _ in range(moments):
        dx, dy = look(hands[-1], box)
        hands.append(move(hands[-1], (0.2 * (dx - GAP), 0.2 * dy)))
    return {"box": box, "hands": hands}


EXAMPLES = pairs(shown((-0.40, 0.10))) + pairs(shown((-0.30, -0.08)))


def test_a_line_that_misses_zero():
    a, b = fit_line([1, 2, 3], [5, 7, 9])
    assert math.isclose(a, 2) and math.isclose(b, 3), f"5, 7, 9 at 1, 2, 3 is 2 x + 3, got {a:.2f} x + {b:.2f}"


def test_the_best_line_through_scattered_points():
    a, b = fit_line([0, 1, 2, 3], [0, 2, 1, 3])
    assert math.isclose(a, 0.8) and math.isclose(b, 0.3), f"the best line is 0.8 x + 0.3, got {a:.2f} x + {b:.2f}"


def test_a_direction_that_was_never_used():
    a, b = fit_line([0.0, 0.0, 0.0], [0.01, 0.01, 0.01])
    assert a == 0 and math.isclose(b, 0.01), f"all views alike, all steps 0.01: got {a} x + {b}"


def test_the_hand_stops_before_the_box():
    rule = fit(EXAMPLES)
    way = [(-0.35, 0.05)]
    for _ in range(40):
        way.append(move(way[-1], follow(rule, look(way[-1], (0.0, 0.0)))))
    left = [-x * 100 for x, _ in way]
    viz.chart("gap", range(len(left)), left, label="the copy", hline=4, x_label="moment", y_label="cm to the box", title="The line is where Rosa stops")
    assert abs(left[-1] - 4) < 0.1, f"the hand stops {left[-1]:.1f} cm before the middle of the box, Rosa at 4 cm"
    assert abs(way[-1][1]) < 1e-3
