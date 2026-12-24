import random

from lab import viz

from see.calibrate import error, fit
from see.camera import CX, CY


def board(f, noise=0.0, seed=4):
    rng = random.Random(seed)
    points = [(x / 10, y / 10, z) for z in (0.8, 1.1) for x in (-3, -1, 1, 3) for y in (-2, 0, 2)]
    pixels = [(CX + f * x / z + rng.gauss(0, noise), CY + f * y / z + rng.gauss(0, noise)) for x, y, z in points]
    return points, pixels


def test_perfect_clicks():
    got = fit(*board(618.0))
    assert abs(got - 618) < 1e-6, f"every dot asks for 618, got {got:.1f}"


def test_real_clicks():
    points, pixels = board(618.0, noise=0.5)
    got = fit(points, pixels)
    assert abs(got - 618) < 2, f"with clicks half a pixel off, f should be within 2 of 618, got {got:.1f}"


def test_error_of_a_perfect_fit():
    assert error(618.0, *board(618.0)) < 1e-9


def test_error_of_the_data_sheet():
    got = error(600.0, [(0.3, 0.4, 1.0)], [(CX + 610 * 0.3, CY + 610 * 0.4)])
    assert abs(got - 5) < 1e-9, f"this dot is 3 pixels off across and 4 down, so 5 pixels, got {got:.2f}"


def test_the_fit_is_the_lowest_point():
    points, pixels = board(618.0, noise=0.5)
    best = fit(points, pixels)
    fs = [590 + 2 * k for k in range(29)]
    errors = [error(f, points, pixels) for f in fs]
    viz.chart("error", fs, errors, label="reprojection error", x_label="focal length f (pixels)", y_label="pixels", title=f"Your best f is {best:.1f}")
    assert error(best, points, pixels) <= min(errors), "some other f fits better than yours"
    assert 0.2 < error(best, points, pixels) < 1.5, f"with these clicks the error should be under 1.5 pixels, got {error(best, points, pixels):.2f}"
