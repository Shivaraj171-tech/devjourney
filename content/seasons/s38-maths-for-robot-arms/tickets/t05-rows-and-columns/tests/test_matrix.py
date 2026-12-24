from lab import viz

from basics.matrix import apply

LEFT = [[0, -1], [1, 0]]


def check(M, p, want):
    got = apply(M, p)
    assert abs(got[0] - want[0]) < 1e-9 and abs(got[1] - want[1]) < 1e-9, f"{M} times {p} should be {want}, got {got}"


def test_stretch():
    check([[2, 0], [0, 3]], (1, 1), (2, 3))


def test_quarter_turn_left():
    check(LEFT, (1, 0), (0, 1))


def test_any_numbers():
    check([[1, 2], [3, 4]], (1, 1), (3, 7))


def test_across_lands_on_the_first_column():
    check([[5, 6], [7, 8]], (1, 0), (5, 7))


def test_turn_the_label():
    label = [(0.1 * k, 0.0) for k in range(1, 9)] + [(0.8, 0.1), (0.8, 0.2)]
    turned = [apply(LEFT, p) for p in label]
    viz.points("label", label + turned, labels=[0] * len(label) + [1] * len(turned), classes=("before", "after your turn"),
               title="A quarter turn to the left", x_label="x", y_label="y")
    assert abs(turned[-1][0] + 0.2) < 1e-9 and abs(turned[-1][1] - 0.8) < 1e-9, (
        f"the hook at (0.8, 0.2) should land at (-0.2, 0.8), got {turned[-1]}")
