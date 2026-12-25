import math

from lab import viz

from spare.arm import hand, jacobian, times, turned
from spare.both import both

START = (1.5, -1.8, 1.0)
CUP = (1, 1, 1)  # the direction of the last link is the sum of all angles


def test_a_resting_hand():
    J = jacobian(START)
    got = both(J, (0.0, 0.0), CUP, 0.2)
    assert math.isclose(sum(got), 0.2) and math.dist(times(J, got), (0, 0)) < 1e-9


def test_the_cup_stays_level():
    q, tips = list(START), []
    for _ in range(150):
        tips.append(math.degrees(sum(q) - sum(START)))
        q = turned(q, both(jacobian(q), (0.0, 0.1), CUP, 0.0), 0.01)
    viz.chart("cup", [k / 100 for k in range(0, 150, 3)], tips[::3], label="the cup", x_label="s", y_label="degrees", title="The hand moves 15 cm straight ahead. How far does the cup tip?")
    viz.chart("cup", [0, 1.5], [5, 5], label="here it spills")
    assert max(abs(t) for t in tips) < 0.1, f"the cup tips by {max(abs(t) for t in tips):.0f} degrees"


def test_the_hand_comes_first():
    J = jacobian(START)
    for turn in (0.0, 0.5, -2.0):
        got = times(J, both(J, (0.1, 0.05), CUP, turn))
        assert math.dist(got, (0.1, 0.05)) < 1e-9, "the second task has disturbed the hand"


def test_both_at_once():
    got = both(jacobian(START), (0.05, -0.1), CUP, 0.3)
    assert math.isclose(sum(got), 0.3), f"the last link should turn at 0.3 rad/s, it turns at {sum(got):.2f}"


def test_what_cannot_be_done_is_left():
    J = jacobian(START)
    x_row = J[0]  # the hand's own x as a second task: the spare joint can't change it
    got = both(J, (0.1, 0.0), x_row, 5.0)
    assert max(abs(s) for s in got) < 3, "it tries to do with the spare joint what the spare joint can't do"
