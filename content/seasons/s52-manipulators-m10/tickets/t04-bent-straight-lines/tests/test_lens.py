import math

from lab import viz

from see.lens import bend, straighten

K1 = -0.25


def test_the_middle():
    assert straighten((0.0, 0.0), K1) == (0.0, 0.0)


def test_no_distortion():
    a, b = straighten((0.4, -0.3), 0.0)
    assert abs(a - 0.4) < 1e-12 and abs(b + 0.3) < 1e-12


def test_there_and_back_in_the_corner():
    point = (0.53, 0.4)
    got = straighten(bend(point, K1), K1)
    off = math.dist(got, point) * 1200
    assert off < 0.1, f"1.2 m below the lens, the corner is still {off:.1f} mm off"


def test_a_lens_that_bends_outwards():
    got = straighten(bend((0.4, 0.3), 0.15), 0.15)
    assert math.dist(got, (0.4, 0.3)) < 1e-6, f"expected (0.4, 0.3), got ({got[0]:.4f}, {got[1]:.4f})"


def test_chart_along_the_diagonal():
    r = [k / 40 * 0.66 for k in range(41)]
    left = [math.dist(straighten(bend((0.8 * x, 0.6 * x), K1), K1), (0.8 * x, 0.6 * x)) * 1200 for x in r]
    raw = [math.dist(bend((0.8 * x, 0.6 * x), K1), (0.8 * x, 0.6 * x)) * 1200 for x in r]
    viz.chart("miss", r, raw, label="with the bent picture", x_label="from the middle to the corner (x / z)", y_label="mm", title="Miss on a table 1.2 m below")
    viz.chart("miss", r, left, label="after your code")
    assert max(left) < 0.1, f"the worst point is still {max(left):.1f} mm off"
