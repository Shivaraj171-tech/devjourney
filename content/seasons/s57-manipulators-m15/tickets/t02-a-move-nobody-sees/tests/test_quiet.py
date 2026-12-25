import math

from lab import viz

from spare.arm import hand, jacobian, joints, times, turned
from spare.quiet import quiet

START = (1.5, -1.8, 1.0)


def walk(q, seconds, dt=0.001):
    """Turn the joints with quiet speeds, looking again at every step."""
    way = [list(q)]
    for _ in range(round(seconds / dt)):
        way.append(turned(way[-1], quiet(jacobian(way[-1])), dt))
    return way


def test_the_hand_has_no_speed():
    for q in (START, (0.6, 0.9, 0.8), (0.2, 1.6, -1.2)):
        J = jacobian(q)
        vx, vy = times(J, quiet(J))
        assert math.hypot(vx, vy) < 1e-9, f"with these joint speeds the hand moves at {math.hypot(vx, vy) * 100:.0f} cm/s"


def test_the_cup_stays():
    way = walk(START, 0.8)
    dots = [p for q in way[::200] for p in joints(q)[1:3]]
    hands = [hand(q) for q in way[::200]]
    viz.points("walk", dots + hands, labels=[0] * len(dots) + [1] * len(hands), classes=("elbows", "hand"), x_label="m", y_label="m", title="The elbows walk, seen from above")
    off = math.dist(hand(way[-1]), hand(START))
    assert off < 0.002, f"the hand has moved by {off * 100:.0f} cm"


def test_the_elbows_do_move():
    way = walk(START, 0.8)
    assert math.dist(joints(way[-1])[2], joints(START)[2]) > 0.05, "the second elbow should have moved"


def test_the_size_is_one():
    assert math.isclose(math.hypot(*quiet(jacobian(START))), 1.0)
    assert quiet([[0.0, 0.0, 0.0], [1.2, 0.7, 0.3]]) == [0.0, 0.0, 0.0], "a stretched arm: here there isn't just one direction"
