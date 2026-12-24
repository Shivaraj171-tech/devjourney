import math

from lab import viz

from see.project import to_pixel
from see.table import CAMERA_HEIGHT, to_table


def seen(x, y, height):
    """The pixel of a box top at (x, y)."""
    return to_pixel((x, y, CAMERA_HEIGHT - height))


def check(x, y, height):
    got = to_table(seen(x, y, height), height)
    off = math.dist(got, (x, y)) * 100
    assert off < 1e-6, f"a box {height * 100:.0f} cm tall at ({x}, {y}): the gripper goes {off:.1f} cm wrong"


def test_flat_parts():
    check(0.4, -0.3, 0.0)


def test_right_below_the_camera():
    check(0.0, 0.0, 0.2)


def test_a_tall_box_at_the_edge():
    check(0.4, 0.3, 0.2)


def test_draw_the_misses():
    places = [(x / 10, y / 10) for x in (-4, -2, 0, 2, 4) for y in (-3, 0, 3)]
    got = [to_table(seen(x, y, 0.2), 0.2) for x, y in places]
    viz.points("table", places + got, labels=[0] * len(places) + [1] * len(got), classes=("the boxes", "where the gripper goes"),
               x_label="x (m)", y_label="y (m)", title="Boxes 20 cm tall, seen from above")
    worst = max(math.dist(a, b) for a, b in zip(places, got)) * 100
    assert worst < 1e-6, f"the worst miss is {worst:.1f} cm"


def test_half_as_tall():
    check(-0.35, 0.2, 0.1)
