import math

from lab import viz

from spare.arm import hand, jacobian, turned
from spare.follow import circle, speed_for
from spare.least import least

START = (1.5, -1.8, 1.0)
X, Y = hand(START)
PLAN = circle((X - 0.12, Y), 0.12, 4.0)
DT = 0.02


def laps(q, n):
    """The distance from the plan at every moment."""
    off = []
    for k in range(round(n * 4.0 / DT)):
        off.append(math.dist(hand(q), PLAN(k * DT)[0]))
        q = turned(q, least(jacobian(q), speed_for(PLAN, k * DT, hand(q))), DT)
    return off


def test_twenty_laps_on_the_line():
    off = laps(START, 20)
    viz.chart("off", [k * DT / 4 for k in range(0, len(off), 20)], [d * 1000 for d in off[::20]], label="beside the plan", x_label="laps", y_label="mm", title="How far is the pen beside the circle?")
    viz.chart("off", [0, 20], [2, 2], label="the pen's width")
    assert max(off[-200:]) < 0.002, f"in the last lap the pen is {max(off[-200:]) * 1000:.0f} mm beside the circle"


def test_a_bad_start_heals():
    q = list(START)
    q[0] += 0.05
    off = laps(q, 1)
    assert off[0] > 0.02 and off[-1] < 0.002, f"it starts {off[0] * 1000:.0f} mm off, and after a lap it is still {off[-1] * 1000:.0f} mm off"


def test_on_the_plan_it_asks_for_the_planned_speed():
    place, speed = PLAN(1.0)
    assert math.dist(speed_for(PLAN, 1.0, place), speed) < 1e-12


def test_it_pulls_towards_the_plan():
    place, speed = PLAN(1.0)
    vx, vy = speed_for(PLAN, 1.0, (place[0] + 0.01, place[1]), pull=5.0)
    assert math.isclose(vx, speed[0] - 0.05) and math.isclose(vy, speed[1]), "1 cm too far right with a pull of 5: 5 cm/s to the left on top"
