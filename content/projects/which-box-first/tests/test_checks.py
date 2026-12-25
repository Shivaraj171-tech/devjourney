"""Checks for the which-box-first project."""

import math

import bench
import picker
from lab import viz

#         x      y     long  wide  high  angle
FLAT = (-0.22, -0.12, 0.20, 0.10, 0.06, 0.3)
TALL = (0.20, 0.10, 0.16, 0.08, 0.18, -0.7)
SMALL = (0.10, -0.20, 0.12, 0.06, 0.10, 1.2)
BOXES = [FLAT, TALL, SMALL]


def need(name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(picker, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


def points_of(boxes, seed=1):
    return need("places")(bench.picture(boxes, seed))


def turned(a, b):
    """Degrees between two directions of a long side."""
    return abs(math.degrees(a - b) + 90) % 180 - 90


def test_places_skip_missing_pixels():
    seen = bench.picture(BOXES)
    answers = sum(z > 0 for row in seen for z in row)
    got = need("places")(seen)
    assert len(got) == answers, f"{answers} pixels have an answer, got {len(got)} places"


def test_places_are_in_metres():
    seen = [[0.0] * bench.W for _ in range(bench.H)]
    seen[10][60] = 0.8
    got = need("places")(seen)
    assert len(got) == 1 and math.dist(got[0], (0.2, -0.2, 0.8)) < 1e-9, f"pixel (60, 10) at 0.8 m is at (0.2, -0.2, 0.8), got {got}"


def test_table_depth():
    got = need("table_depth")(points_of(BOXES))
    assert abs(got - bench.TABLE) < 0.003, f"the table is {bench.TABLE} m away, got {got:.3f}"


def test_table_depth_when_it_is_nearly_covered():
    crowd = [(-0.24, y, 0.34, 0.15, 0.04 + 0.05 * i, 0.0) for i, y in enumerate((-0.2, 0.0, 0.2))] + [(0.19, y, 0.34, 0.15, 0.20 + 0.05 * i, 0.0) for i, y in enumerate((-0.2, 0.0, 0.2))]
    got = need("table_depth")(points_of(crowd))
    assert abs(got - bench.TABLE) < 0.003, f"six boxes cover more than half of the table, which is {bench.TABLE} m away. Got {got:.3f}"


def test_one_heap_per_box():
    heaps = need("boxes")(points_of(BOXES), bench.TABLE)
    viz.points("top", [p[:2] for heap in heaps for p in heap], labels=[i % 2 for i, heap in enumerate(heaps) for _ in heap], classes=("first, third, ...", "second, fourth, ..."), x_label="x (m)", y_label="y (m)", title="Your heaps, seen from above")
    assert len(heaps) == 3, f"three boxes stand there, got {len(heaps)} heaps"


def test_ghosts_are_no_box():
    ghosts = [(0.3, 0.02 * k, 0.8) for k in range(4)]
    heaps = need("boxes")(points_of([FLAT]) + ghosts, bench.TABLE)
    assert len(heaps) == 1, f"one box and four points in the air, got {len(heaps)} heaps"


def flat_top():
    c, s = math.cos(0.5), math.sin(0.5)
    return [(0.1 + 0.01 * (i * c - j * s), 0.05 + 0.01 * (i * s + j * c), 0.8) for i in range(-8, 9) for j in range(-3, 4)]


def test_grip_of_a_flat_top():
    x, y, height, angle = need("grip")(flat_top(), 0.9)
    assert math.dist((x, y), (0.1, 0.05)) < 1e-6, f"the middle is at (0.1, 0.05), got ({x:.3f}, {y:.3f})"
    assert abs(height - 0.1) < 1e-6, f"the box is 10 cm high, got {height * 100:.1f} cm"
    assert turned(angle, 0.5) < 0.1, f"the long side points to {math.degrees(0.5):.0f} degrees, got {math.degrees(angle):.0f}"


def test_grip_ignores_the_sides():
    side = [(0.0, 0.05 + 0.01 * k, 0.81 + 0.01 * j) for k in range(-3, 4) for j in range(1, 8)]
    x, y, height, _ = need("grip")(flat_top() + side, 0.9)
    assert math.dist((x, y), (0.1, 0.05)) < 1e-6 and abs(height - 0.1) < 1e-6, f"points on one side moved the grip to ({x:.3f}, {y:.3f}), {height * 100:.1f} cm high"


def test_the_list_starts_with_the_highest():
    for seed in (1, 2, 3):
        got = need("picking_list")(bench.picture(BOXES, seed))
        assert len(got) == 3, f"three boxes, got {len(got)}"
        for (x, y, height, angle), box in zip(got, (TALL, SMALL, FLAT)):
            assert math.dist((x, y), box[:2]) < 0.012, f"the box {box[4] * 100:.0f} cm high is at {box[:2]}, got ({x:.2f}, {y:.2f})"
            assert abs(height - box[4]) < 0.006, f"a box is {box[4] * 100:.0f} cm high, got {height * 100:.1f} cm"
            assert turned(angle, box[5]) < 10, f"its long side points to {math.degrees(box[5]):.0f} degrees, got {math.degrees(angle):.0f}"


def test_an_empty_table():
    assert need("picking_list")(bench.picture([])) == []
