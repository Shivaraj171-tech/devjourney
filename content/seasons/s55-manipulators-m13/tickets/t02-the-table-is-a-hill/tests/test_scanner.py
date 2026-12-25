import math

from lab import viz

from cloud.camera import CX, CY, F, H, W, picture
from cloud.points import cloud
from cloud.scanner import straight_out


def scan(boxes):
    """What the scanner reads: the length of the beam."""
    return [[math.hypot((u - CX) * z / F, (v - CY) * z / F, z) for u, z in enumerate(row)] for v, row in enumerate(picture(boxes))]


def test_straight_ahead_nothing_changes():
    assert abs(straight_out(scan([]))[int(CY)][int(CX)] - 1.0) < 1e-9


def test_the_table_is_flat():
    points = cloud(straight_out(scan([])))
    middle = [p for p in points if abs(p[1]) < 1e-9]
    viz.chart("table", [p[0] * 100 for p in middle], [(1 - p[2]) * 100 for p in middle], label="as points", x_label="cm beside the middle", y_label="cm above the table", title="A cut through the steel table")
    viz.chart("table", [-60, 60], [10, 10], label="a 10 cm box")
    lowest = max(z for _, _, z in points)
    assert abs(lowest - 1.0) < 1e-6, f"one corner hangs {(lowest - 1) * 100:.0f} cm below the middle"


def test_a_box_at_the_edge_keeps_its_height():
    seen = straight_out(scan([((0.30, 0.42), (-0.05, 0.10), (0.9, 1.0))]))
    top = min(min(row) for row in seen)
    assert abs(top - 0.9) < 1e-6, f"the box is 10 cm high, the points say {(1 - top) * 100:.1f} cm"


def test_a_missing_answer_stays_missing():
    assert straight_out([[0.0] * W] * H)[0][0] == 0
