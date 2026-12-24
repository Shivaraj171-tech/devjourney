"""Checks for the grip finder project."""

import math

import grip
from lab import viz


def need(module, name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(module, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


def box(w, h, n=5):
    """Contacts round a w by h box centred on (0, 0)."""
    out = []
    for k in range(n):
        x, y = w * ((k + 0.5) / n - 0.5), h * ((k + 0.5) / n - 0.5)
        out += [((x, -h / 2), (0, 1)), ((x, h / 2), (0, -1)), ((-w / 2, y), (1, 0)), ((w / 2, y), (-1, 0))]
    return out


def test_inside_cone():
    inside_cone = need(grip, "inside_cone")
    for push, want in (((0, 1), True), ((0.4, 1), True), ((-0.4, 1), True), ((0.6, 1), False), ((0, -1), False), ((1, 0), False)):
        got = inside_cone(push, (0, 1), 0.5)
        assert got == want, f"push {push} on a finger facing (0, 1), mu 0.5: expected {want}, got {got}"


def test_opposite_sides_hold():
    holds = need(grip, "holds")
    left, right = ((-0.03, 0.0), (1, 0)), ((0.03, 0.01), (-1, 0))
    assert holds(left, right, 0.4) is True, "two fingers on opposite sides should hold"
    assert holds(right, left, 0.4) is True, "the order of the fingers should not matter"
    assert holds(left, right, 0.1) is False, "with mu 0.1 the line between them is too slanted: expected False"


def test_neighbouring_sides_do_not():
    holds = need(grip, "holds")
    got = holds(((-0.03, 0.0), (1, 0)), ((0.0, 0.03), (0, -1)), 0.4)
    assert got is False, f"fingers on two neighbouring sides slip off: expected False, got {got}"


def test_squeeze():
    squeeze = need(grip, "squeeze")
    got = squeeze(1.0, 0.5)
    assert got is not None and abs(got - 19.62) < 1e-6, f"1 kg at mu 0.5 should need 19.62 N, got {got}"


def test_best_grip_on_a_box():
    best_grip = need(grip, "best_grip")
    contacts = box(0.10, 0.06)
    pair = best_grip(contacts, (0.02, 0.0), 0.4, 0.08)
    assert pair is not None and len(pair) == 2, f"expected a pair of contacts, got {pair!r}"
    (a, _), (b, _) = pair
    viz.points("part", [c[0] for c in contacts], labels=[c[0] in (a, b) for c in contacts], classes=("edge", "your grip"),
               x_label="x (m)", y_label="y (m)", title="The grip your code chose")
    middle = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    assert math.dist(middle, (0.02, 0.0)) < 1e-6, f"the middle of the grip should be (0.02, 0), got ({middle[0]:.3f}, {middle[1]:.3f})"


def test_best_grip_respects_the_opening():
    best_grip = need(grip, "best_grip")
    (a, _), (b, _) = best_grip(box(0.10, 0.06), (0.0, 0.0), 0.4, 0.08)
    assert math.dist(a, b) <= 0.08, f"the gripper opens 0.08 m, got a grip {math.dist(a, b):.3f} m wide"


def test_no_grip_gives_none():
    best_grip = need(grip, "best_grip")
    got = best_grip(box(0.10, 0.06), (0.0, 0.0), 0.4, 0.03)
    assert got is None, f"nothing is narrow enough: expected None, got {got}"
