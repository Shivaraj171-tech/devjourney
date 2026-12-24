import math

from lab import viz

from basics.length import distance, in_reach


def check(a, b, want):
    got = distance(a, b)
    assert abs(got - want) < 1e-9, f"from {a} to {b} should be {want} m, got {got:.3f}"


def test_straight_ahead():
    check((0, 0), (0.8, 0), 0.8)


def test_straight_down():
    check((0.2, 0.9), (0.2, 0.4), 0.5)


def test_across_and_up():
    check((0, 0), (0.6, 0.8), 1.0)


def test_between_two_boxes():
    check((1, 1), (4, 5), 5.0)


def test_which_boxes_are_in_reach():
    boxes = [(0.5, 0.5), (0.6, 0.8), (-0.4, 0.6), (0.85, 0.0), (-0.7, -0.7), (0.3, -0.8)]
    says = [in_reach((0, 0), b, 0.9) for b in boxes]
    viz.points("boxes", boxes, labels=says, classes=("refused", "in reach"), x_label="x (m)", y_label="y (m)",
               title="Which boxes your code lets Grabby pick")
    want = [math.hypot(*b) <= 0.9 for b in boxes]
    assert says == want, f"for boxes at {boxes} expected {want}, got {says}"
