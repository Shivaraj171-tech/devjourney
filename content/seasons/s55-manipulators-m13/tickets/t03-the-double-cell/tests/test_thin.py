from collections import Counter

from lab import viz

from cloud.camera import picture
from cloud.points import cloud
from cloud.thin import cell, thin

RULER = [(-0.0495 + 0.001 * k, 0.005, 0.805) for k in range(100)]  # 10 cm, a mark every millimetre


def test_the_ruler_has_ten_even_pieces():
    kept = sorted(x for x, _, _ in thin(RULER, 0.01))
    counts = Counter(cell(p, 0.01)[0] for p in RULER)
    numbers = sorted(counts)
    viz.chart("cells", numbers, [counts[n] for n in numbers], label="points in it", hline=10, x_label="number of the cell", y_label="points", title="How many marks of the ruler fall into each cell?")
    gaps = [(b - a) * 100 for a, b in zip(kept, kept[1:])]
    assert len(kept) == 10, f"10 cm at 1 cm per point are 10 points, got {len(kept)}"
    assert max(gaps) < 1.01, f"the widest gap is {max(gaps):.1f} cm"


def test_left_and_right_of_zero_are_different_cells():
    assert cell((-0.004, 0.0, 0.0), 0.01) != cell((0.004, 0.0, 0.0), 0.01)
    assert cell((-0.004, 0.0, 0.0), 0.01) == cell((-0.009, 0.0, 0.0), 0.01)


def test_the_kept_point_is_the_middle_of_its_cell():
    got = thin([(0.021, 0.0, 0.5), (0.025, 0.0, 0.5), (0.095, 0.0, 0.5)], 0.01)
    assert len(got) == 2 and min(abs(x - 0.023) for x, _, _ in got) < 1e-9


def test_a_whole_picture():
    points = [(x, y, z + 0.004) for x, y, z in cloud(picture([]))]
    few = thin(points, 0.05)
    assert len(few) < len(points) / 8, f"{len(few)} of {len(points)} points are left"
    per_cell = Counter(cell(p, 0.05)[:2] for p in points)
    assert max(per_cell.values()) <= 16, f"one cell holds {max(per_cell.values())} points, 16 is the most a 5 cm cell can hold here"
