import math
import random

from lab import viz

from cloud.camera import picture
from cloud.plane import find_table, off
from cloud.points import cloud
from cloud.thin import thin

BOX = ((0.12, 0.45), (-0.30, 0.30), (0.8, 1.0))


def seen(boxes):
    """A thinned cloud that trembles by about a millimetre."""
    rng = random.Random(7)
    return [(x, y, z + rng.gauss(0, 0.001)) for x, y, z in thin(cloud(picture(boxes)), 0.04)]


def tilt(plane):
    return math.degrees(math.acos(min(1.0, abs(plane[0][2]))))


def test_an_empty_table():
    plane = find_table(seen([]))
    assert tilt(plane) < 1.5, f"the empty table is tilted by {tilt(plane):.1f} degrees"


def test_a_box_does_not_tilt_the_table():
    points = seen([BOX])
    plane = find_table(points)
    (a, b, c), d = plane
    cut = [p for p in points if abs(p[1]) < 0.12]
    line = [k / 100 for k in range(-50, 51, 2)]
    viz.points("side", [(x, 1 - z) for x, _, z in cut] + [(x, 1 - (d - a * x) / c) for x in line], labels=[0] * len(cut) + [1] * len(line), classes=("the cloud", "the plane found"), x_label="m to the right", y_label="m above the table", title="Seen from the side")
    assert tilt(plane) < 1.5, f"the plane is tilted by {tilt(plane):.0f} degrees"


def test_the_table_is_on_it_and_the_box_is_not():
    points = seen([BOX])
    plane = find_table(points)
    table = [p for p in points if p[2] > 0.99]
    on = sum(off(plane, p) < 0.012 for p in table) / len(table)
    assert on > 0.95, f"only {on:.0%} of the table's points lie on the plane"
    assert all(off(plane, p) > 0.15 for p in points if p[2] < 0.81), "the plane runs through the box"


def test_a_slanted_table():
    slanted = [(x, y, z + 0.3 * x) for x, y, z in seen([BOX])]
    want = math.degrees(math.atan(0.3))
    assert abs(tilt(find_table(slanted)) - want) < 2, f"this table is tilted by {want:.0f} degrees, got {tilt(find_table(slanted)):.0f}"
