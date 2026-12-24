import math

from lab import viz

from basics.shadows import end_of


def check(length, angle, want):
    x, y = end_of(length, angle)
    assert abs(x - want[0]) < 1e-3 and abs(y - want[1]) < 1e-3, (
        f"length {length} at {angle} degrees should end at {want}, got ({x:.3f}, {y:.3f})")


def test_draw_the_elbow():
    angles = range(0, 181, 3)
    viz.arm([[math.radians(a)] for a in angles], (0.5,), ghost=[end_of(0.5, a) for a in angles],
            title="The upper arm, and your elbow marker", caption="The cross is where end_of() puts the elbow.")
    check(0.5, 30, (0.433, 0.25))


def test_flat_along_x():
    check(0.5, 0, (0.5, 0.0))


def test_straight_up():
    check(0.5, 90, (0.0, 0.5))


def test_at_45_degrees():
    check(1.0, 45, (0.707, 0.707))


def test_past_the_top():
    check(1.0, 120, (-0.5, 0.866))
