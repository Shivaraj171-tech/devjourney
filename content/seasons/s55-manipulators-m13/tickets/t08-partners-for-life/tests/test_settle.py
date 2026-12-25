import math

from lab import viz

from cloud.fit import place
from cloud.settle import miss, settle


def outline(corners, step):
    """Points along the edges."""
    out = []
    for (ax, ay), (bx, by) in zip(corners, corners[1:] + corners[:1]):
        n = round(math.dist((ax, ay), (bx, by)) / step)
        out += [(ax + (bx - ax) * k / n, ay + (by - ay) * k / n) for k in range(n)]
    return out


BRACKET = outline([(0, 0), (0.10, 0), (0.10, 0.02), (0.02, 0.02), (0.02, 0.06), (0, 0.06)], 0.002)
TRUE = (math.radians(25), (0.40, 0.20))
SEEN = [place(TRUE, p) for p in BRACKET[::5]]
GUESS = (0.0, (0.41, 0.21))


def degrees_off(pose):
    return abs((math.degrees(pose[0] - TRUE[0]) + 180) % 360 - 180)


def test_from_a_rough_guess():
    pose = settle(BRACKET, SEEN, GUESS)
    rounds = [1, 2, 3, 5, 8, 12, 20]
    viz.chart("miss", [0] + rounds, [miss(BRACKET, SEEN, GUESS) * 1000] + [miss(BRACKET, SEEN, settle(BRACKET, SEEN, GUESS, r)) * 1000 for r in rounds], label="average gap", x_label="rounds", y_label="mm", title="Does it get closer?")
    assert degrees_off(pose) < 1, f"after 20 rounds it is still {degrees_off(pose):.0f} degrees off"


def test_the_place_is_right_too():
    pose = settle(BRACKET, SEEN, GUESS)
    off = math.dist(pose[1], TRUE[1]) * 1000
    assert off < 2, f"the bracket is {off:.1f} mm away from where the drawing lies"


def test_more_rounds_help():
    one, ten = (miss(BRACKET, SEEN, settle(BRACKET, SEEN, GUESS, r)) for r in (1, 10))
    assert ten < one / 2, f"{one * 1000:.1f} mm after 1 round, {ten * 1000:.1f} mm after 10"


def test_a_right_guess_stays_right():
    assert degrees_off(settle(BRACKET, SEEN, TRUE)) < 0.01


def test_half_of_the_outline_is_enough():
    half = SEEN[:len(SEEN) * 2 // 3]
    assert degrees_off(settle(BRACKET, half, GUESS, 40)) < 3, "the hidden third must not count against it"
