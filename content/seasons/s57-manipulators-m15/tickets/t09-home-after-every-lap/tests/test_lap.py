import math

from lab import viz

from spare.arm import hand
from spare.follow import circle
from spare.lap import lap

START = (1.5, -1.8, 1.0)
X, Y = hand(START)
PLAN = circle((X - 0.12, Y), 0.12, 4.0)


def after(laps, home):
    """How many degrees the third joint is from its first angle after each lap."""
    q, out = START, [0.0]
    for _ in range(laps):
        q = lap(q, PLAN, 4.0, home)[-1]
        out.append(math.degrees(q[2] - START[2]))
    return out


def test_the_pen_is_on_the_circle():
    way = lap(START, PLAN, 4.0, START)
    assert len(way) == 401, f"4 s in steps of 0.01 s: the start and 400 more, got {len(way)}"
    off = max(math.dist(hand(q), PLAN(k * 0.01)[0]) for k, q in enumerate(way))
    assert off < 0.002, f"the pen is up to {off * 1000:.0f} mm beside the circle"


def test_without_a_home_it_wanders():
    drift = after(6, None)
    assert drift[-1] > 5, f"without a wish joint 3 should wander by several degrees in 6 laps, got {drift[-1]:.1f}"


def test_with_a_home_it_comes_back():
    alone, homely = after(8, None), after(8, START)
    viz.chart("drift", range(9), alone, label="without a home", x_label="laps", y_label="degrees", title="Joint 3 after each lap, against its first angle")
    viz.chart("drift", range(9), homely, label="with a home")
    assert abs(homely[-1]) < 1.5, f"after 8 laps joint 3 is {homely[-1]:.1f} degrees from where it began"


def test_it_does_not_get_worse():
    homely = after(8, START)
    assert abs(homely[8] - homely[4]) < 0.1, f"from lap 4 to lap 8 it still wanders by {abs(homely[8] - homely[4]):.1f} degrees"
