"""Checks for the what the camera sees project."""

import math
import random

import camera
import look
from lab import viz


def need(name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(look, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


def rect(u0, v0, w, h, angle=0.0):
    """The pixels of a box in the picture: its middle, its sides and its turn from u towards v."""
    c, s = math.cos(angle), math.sin(angle)
    return [(u, v) for v in range(camera.HEIGHT) for u in range(camera.WIDTH)
            if abs(c * (u - u0) + s * (v - v0)) <= w / 2 and abs(-s * (u - u0) + c * (v - v0)) <= h / 2]


def picture(*shapes, seed=1):
    rng = random.Random(seed)
    image = [[rng.randint(10, 60) for _ in range(camera.WIDTH)] for _ in range(camera.HEIGHT)]
    for pixels in shapes:
        for u, v in pixels:
            image[v][u] = rng.randint(180, 250)
    return image


def turned(a, b):
    """How far two directions differ, in degrees. Half a turn makes no difference."""
    d = (a - b) % math.pi
    return math.degrees(min(d, math.pi - d))


def photo(boxes, hand, wrist, dust=()):
    """What the camera sees of boxes (x, y, angle, length, width) in the base frame."""
    shapes = []
    for x, y, angle, length, width in boxes:
        c, s = math.cos(-wrist), math.sin(-wrist)
        dx, dy = x - hand[0], y - hand[1]
        px, py = c * dx - s * dy - camera.OFFSET[0], s * dx + c * dy - camera.OFFSET[1]
        k = camera.F / camera.DISTANCE
        shapes.append(rect(camera.CX + k * px, camera.CY - k * py, k * length, k * width, wrist - angle))
    return picture(*shapes, [(u, v) for u, v in dust])


def check_targets(boxes, hand, wrist, dust=()):
    image = photo(boxes, hand, wrist, dust)
    got = need("targets")(image, hand, wrist)
    assert got is not None and len(got) == len(boxes), f"there are {len(boxes)} boxes in this picture, got {got!r}"
    for (x, y, angle, *_), (gx, gy, ga) in zip(boxes, got):
        off = math.dist((x, y), (gx, gy)) * 1000
        assert off < 6, f"a box is at ({x:.2f}, {y:.2f}), you say ({gx:.2f}, {gy:.2f}), {off:.0f} mm off"
        assert turned(angle, ga) < 6, f"the box at ({x:.2f}, {y:.2f}) is turned by {math.degrees(angle):.0f} degrees, you are {turned(angle, ga):.0f} degrees off"
    return image, got


def test_two_boxes_are_two_patches():
    a, b = rect(20, 15, 14, 8), rect(55, 40, 20, 10)
    got = need("patches")(picture(a, b))
    assert got is not None and len(got) == 2, f"there are two patches here, got {got if got is None else len(got)}"
    assert sorted(sorted(map(tuple, p)) for p in got) == sorted([sorted(a), sorted(b)]), "the patches should hold every bright pixel once, as (u, v)"


def test_an_empty_table():
    assert need("patches")(picture()) == [], "with nothing bright there are no patches"


def test_middle_of_a_patch():
    u, v, _ = need("pose")(rect(30, 20, 12, 6))
    assert math.dist((u, v), (30, 20)) < 1e-9, f"the middle is (30, 20), got ({u:.1f}, {v:.1f})"


def test_angle_of_a_patch():
    for deg in (0, 30, 90, 120):
        *_, got = need("pose")(rect(40, 30, 26, 10, math.radians(deg)))
        assert turned(got, math.radians(deg)) < 4, f"this box is turned by {deg} degrees, got {math.degrees(got):.0f}"


def test_place_below_the_lens():
    got = need("place")(camera.CX, camera.CY, (0.4, 0.1), 0.0)
    assert math.dist(got, (0.48, 0.11)) < 1e-9, f"the middle of the picture is right below the lens, at (0.48, 0.11), got {got}"
    got = need("place")(camera.CX, camera.CY - 15, (0.4, 0.1), 0.0)
    assert math.dist(got, (0.48, 0.21)) < 1e-9, f"15 pixels further up in the picture is 10 cm more y, so (0.48, 0.21), got {got}"


def test_place_with_a_turned_wrist():
    got = need("place")(camera.CX + 15, camera.CY, (0.4, 0.1), math.pi / 2)
    assert math.dist(got, (0.39, 0.28)) < 1e-9, f"with the wrist at 90 degrees this pixel is at (0.39, 0.28), got ({got[0]:.2f}, {got[1]:.2f})"


def test_targets_of_one_picture():
    hand, wrist = (0.40, 0.10), math.radians(25)
    boxes = [(0.52, 0.16, math.radians(70), 0.14, 0.07), (0.38, 0.22, math.radians(-10), 0.10, 0.05)]
    dust = [(5, 5), (6, 5), (70, 52), (70, 53)]
    image, got = check_targets(boxes, hand, wrist, dust)
    viz.grid("picture", [row[::2] for row in image[::2]], x_label="u", y_label="v", title="The picture, every second pixel")
    viz.points("arm", [b[:2] for b in boxes] + [g[:2] for g in got] + [hand], labels=[0] * len(boxes) + [1] * len(got) + [2],
               classes=("the boxes", "your targets", "the hand"), x_label="x (m)", y_label="y (m)", title="The same in the arm's frame")


def test_from_other_places():
    for deg in (0, 90, 200):
        w = math.radians(deg)
        c, s = math.cos(w), math.sin(w)
        boxes = [(0.3 + c * a - s * b, -0.2 + s * a + c * b, w + t, 0.13, 0.06) for a, b, t in ((0.10, 0.03, 0.5),)]
        check_targets(boxes, (0.3, -0.2), w, dust=[(3, 50)])
    got = need("targets")(picture(), (0.3, 0.2), 0.0)
    assert got == [], f"an empty table has no targets, got {got!r}"
