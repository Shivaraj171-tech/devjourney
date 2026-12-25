import math

from lab import viz

from cloud.find import find, guess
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
HINGE = outline([(0, 0), (0.05, 0), (0.05, 0.05), (0, 0.05)], 0.002)


def lying(shape, degrees, x=0.3, y=-0.1):
    return [place((math.radians(degrees), (x, y)), p) for p in shape[::5]]


def degrees_off(pose, degrees):
    return abs((math.degrees(pose[0]) - degrees + 180) % 360 - 180)


def test_any_way_round():
    for degrees in (0, 80, 140, 200, 290):
        pose = find(BRACKET, lying(BRACKET, degrees))
        assert pose is not None, f"turned by {degrees} degrees, and it says there is no bracket"
        assert degrees_off(pose, degrees) < 2, f"turned by {degrees} degrees, the drawing lies {degrees_off(pose, degrees):.0f} degrees off"


def test_what_each_guess_leads_to():
    seen = lying(BRACKET, 200)
    angles = range(0, 360, 45)
    left = [miss(BRACKET, seen, settle(BRACKET, seen, guess(BRACKET, seen, math.radians(a)))) * 1000 for a in angles]
    viz.chart("guesses", list(angles), left, label="gap that is left", x_label="first guess (degrees)", y_label="mm", title="A bracket turned by 200 degrees")
    pose = find(BRACKET, seen)
    assert pose is not None and miss(BRACKET, seen, pose) * 1000 <= min(left) + 1e-6, "one of the guesses would have been better"


def test_a_hinge_is_no_bracket():
    assert find(BRACKET, lying(HINGE, 20)) is None, "it took a hinge for a bracket"


def test_the_place_is_right():
    pose = find(BRACKET, lying(BRACKET, 140, 0.55, 0.25))
    assert pose is not None and math.dist(pose[1], (0.55, 0.25)) < 0.003
