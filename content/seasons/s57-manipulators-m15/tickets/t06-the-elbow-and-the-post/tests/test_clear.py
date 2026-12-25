import math

from lab import viz

from spare.arm import hand, jacobian, joints, turned
from spare.clear import keep_clear
from spare.follow import circle, speed_for
from spare.wish import with_wish

START = (1.5, -1.8, 1.0)
X, Y = hand(START)
PLAN = circle((X - 0.12, Y), 0.12, 4.0)
POST = (0.32, 0.26)
DT = 0.01


def work(push):
    """Two laps. The smallest gap between elbow and post, and how far the pen gets off the circle."""
    q, elbows, off = list(START), [], 0.0
    for k in range(800):
        elbows.append(joints(q)[2])
        off = max(off, math.dist(hand(q), PLAN(k * DT)[0]))
        q = turned(q, with_wish(jacobian(q), speed_for(PLAN, k * DT, hand(q)), keep_clear(q, POST, push=push)), DT)
    return elbows, off


def test_the_elbow_stays_clear():
    with_it, _ = work(20.0)
    without, _ = work(0.0)
    viz.chart("gap", [k * DT for k in range(0, 800, 10)], [math.dist(e, POST) * 100 for e in with_it[::10]], label="with the wish", hline=6, x_label="s", y_label="cm", title="From the second elbow to the middle of the post")
    viz.chart("gap", [k * DT for k in range(0, 800, 10)], [math.dist(e, POST) * 100 for e in without[::10]], label="without")
    gap = min(math.dist(e, POST) for e in with_it)
    assert gap > 0.06, f"the elbow comes within {gap * 100:.1f} cm of the middle of the post, 6 cm is needed"


def test_the_hand_does_not_notice():
    _, off = work(20.0)
    assert off < 0.003, f"the pen is up to {off * 1000:.0f} mm beside the circle"


def test_far_away_there_is_no_wish():
    assert keep_clear(START, (-1.0, -1.0)) == [0.0, 0.0, 0.0]


def test_the_wish_moves_the_elbow_away():
    q = START
    post = (joints(q)[2][0] - 0.1, joints(q)[2][1])
    before = math.dist(joints(q)[2], post)
    after = math.dist(joints(turned(q, keep_clear(q, post), 0.01))[2], post)
    assert after > before, "with nothing but the wish, the elbow should move away from the post"
    assert keep_clear(q, post)[2] == 0, "joint 3 sits in the second elbow and can't move it"
