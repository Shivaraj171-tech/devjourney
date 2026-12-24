from lab import viz

from see.project import to_pixel


def check(point, want):
    u, v = to_pixel(point)
    assert abs(u - want[0]) < 1e-6 and abs(v - want[1]) < 1e-6, f"{point} should land on pixel {want}, got ({u:.0f}, {v:.0f})"


def test_draw_two_rows_of_boxes():
    row = [(x / 10, y / 10, z) for z in (1.0, 2.0) for x in (-3, -1, 1, 3) for y in (-2, 2)]
    pixels = [to_pixel(p) for p in row]
    viz.points("picture", [(u, 480 - v) for u, v in pixels], labels=[p[2] > 1.5 for p in row], classes=("1 m away", "2 m away"),
               x_label="across (pixels)", y_label="up (pixels)", title="Eight marks at 1 m and the same eight at 2 m")
    wide = [max(u for (u, _), p in zip(pixels, row) if p[2] == z) - min(u for (u, _), p in zip(pixels, row) if p[2] == z) for z in (1.0, 2.0)]
    assert abs(wide[1] - wide[0] / 2) < 1e-6, f"twice as far should look half as wide, got {wide[0]:.0f} and {wide[1]:.0f} pixels"


def test_one_metre_away():
    check((0.2, -0.1, 1.0), (440, 180))


def test_two_metres_away():
    check((0.2, -0.1, 2.0), (380, 210))


def test_straight_ahead():
    check((0.0, 0.0, 3.0), (320, 240))


def test_same_line_of_sight_same_pixel():
    a, b = to_pixel((0.1, 0.05, 0.8)), to_pixel((0.2, 0.1, 1.6))
    assert abs(a[0] - b[0]) < 1e-6 and abs(a[1] - b[1]) < 1e-6, f"both points lie on one line through the lens, got {a} and {b}"
