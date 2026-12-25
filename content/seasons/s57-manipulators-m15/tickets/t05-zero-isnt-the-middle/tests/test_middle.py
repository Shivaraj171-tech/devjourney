import math

from lab import viz

from spare.arm import hand, jacobian, turned
from spare.follow import circle, speed_for
from spare.middle import to_middle, used
from spare.wish import with_wish

STOPS = [(math.radians(a), math.radians(b)) for a, b in ((-170, 170), (-170, 170), (20, 150))]
START = (1.4, 1.0, 0.6)
X, Y = hand(START)
PLAN = circle((X - 0.12, Y), 0.12, 4.0)
DT = 0.01


def work(laps, wish):
    q, way, off = list(START), [], 0.0
    for k in range(round(laps * 4.0 / DT)):
        way.append(q)
        off = max(off, math.dist(hand(q), PLAN(k * DT)[0]))
        speeds = with_wish(jacobian(q), speed_for(PLAN, k * DT, hand(q)), wish(q))
        q = turned(q, speeds, DT)
    return way, off


def test_joint_three_keeps_clear_of_its_stop():
    way, _ = work(3, lambda q: to_middle(q, STOPS))
    third = [math.degrees(q[2]) for q in way]
    viz.chart("third", [k * DT for k in range(0, len(way), 10)], third[::10], label="joint 3", hline=20, x_label="s", y_label="degrees", title="Joint 3 on its way, with its stop at 20 degrees")
    viz.chart("third", [0, 12], [85, 85], label="middle of its range")
    assert min(third) > 25, f"joint 3 goes down to {min(third):.0f} degrees, and its stop is at 20"


def test_the_hand_does_not_notice():
    _, off = work(3, lambda q: to_middle(q, STOPS))
    assert off < 0.002, f"the pen is up to {off * 1000:.0f} mm beside the circle"


def test_in_the_middle_there_is_nothing_to_wish():
    middle = [(a + b) / 2 for a, b in STOPS]
    assert max(abs(s) for s in to_middle(middle, STOPS)) < 1e-12


def test_it_points_away_from_the_nearer_stop():
    low, high = (to_middle([0.0, 0.0, math.radians(d)], STOPS)[2] for d in (25, 145))
    assert low > 0 > high, "near the stop at 20 degrees it should turn up, near the one at 150 down"


def test_it_leaves_more_room_than_no_wish():
    worst = [max(max(used(q, STOPS)) for q in work(3, wish)[0]) for wish in (lambda q: to_middle(q, STOPS), lambda q: [0.0] * 3)]
    assert worst[0] < worst[1], f"with the wish {worst[0]:.0%} of the room is used, without it {worst[1]:.0%}"
