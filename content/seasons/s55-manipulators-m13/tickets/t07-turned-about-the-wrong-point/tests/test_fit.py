import math
import random

from lab import viz

from cloud.fit import fit, place

# The outline of an L-shaped bracket, 10 cm by 6 cm.
BRACKET = [(0.0, 0.0), (0.05, 0.0), (0.10, 0.0), (0.10, 0.02), (0.06, 0.02), (0.02, 0.02), (0.02, 0.04), (0.02, 0.06), (0.0, 0.06), (0.0, 0.03)]


def seen(degrees, x, y, wobble=0.0):
    rng = random.Random(3)
    pose = (math.radians(degrees), (x, y))
    return [tuple(c + rng.gauss(0, wobble) for c in place(pose, p)) for p in BRACKET]


def test_near_the_corner():
    angle, _ = fit(BRACKET, seen(30, 0.0, 0.0))
    assert abs(math.degrees(angle) - 30) < 0.01, f"turned by 30 degrees, got {math.degrees(angle):.1f}"


def test_the_place_does_not_change_the_angle():
    xs = [0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6]
    got = [math.degrees(fit(BRACKET, seen(30, x, 0.0))[0]) for x in xs]
    viz.chart("angle", [x * 100 for x in xs], got, label="the angle found", hline=30, x_label="cm along the table", y_label="degrees", title="The same bracket, turned by 30 degrees")
    viz.chart("angle", [0, 60], [0, 0], label="not turned")
    assert all(abs(g - 30) < 0.01 for g in got), f"60 cm along, the same bracket is turned by {got[-1]:.1f} degrees"


def test_the_drawing_lies_on_the_part():
    points = seen(-75, 0.4, 0.3)
    pose = fit(BRACKET, points)
    worst = max(math.dist(place(pose, a), b) for a, b in zip(BRACKET, points))
    assert worst < 1e-9, f"one point of the drawing is {worst * 1000:.0f} mm beside the part"


def test_more_than_half_a_turn():
    angle, _ = fit(BRACKET, seen(170, 0.2, -0.1))
    assert abs(math.degrees(angle) - 170) < 0.01, f"turned by 170 degrees, got {math.degrees(angle):.1f}"


def test_a_little_noise_costs_little():
    angle, _ = fit(BRACKET, seen(30, 0.5, 0.2, wobble=0.001))
    assert abs(math.degrees(angle) - 30) < 2, f"with 1 mm of noise the angle is {math.degrees(angle):.1f} degrees"
