"""Checks for the pen plotter project."""

import math

import arm
import plotter
from lab import viz


def need(module, name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(module, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


def test_share_starts_and_stops_gently():
    share = need(plotter, "share")
    for t, want in ((-1, 0), (0, 0), (0.5, 0.15625), (1, 0.5), (2, 1), (3, 1)):
        got = share(t, 2)
        assert got is not None and abs(got - want) < 1e-9, f"share({t}, 2) should be {want}, got {got}"


def test_side_goes_from_a_to_b():
    side = need(plotter, "side")
    pts = side((0.2, 0.3), (0.5, 0.1), 1.0, 0.02)
    assert pts is not None and len(pts) == 51, f"1 s at 0.02 s per point should give 51 points, got {len(pts or [])}"
    assert math.dist(pts[0], (0.2, 0.3)) < 1e-9 and math.dist(pts[-1], (0.5, 0.1)) < 1e-9, (
        f"expected to go from (0.2, 0.3) to (0.5, 0.1), got {pts[0]} to {pts[-1]}")
    assert math.dist(pts[25], (0.35, 0.2)) < 1e-9, f"halfway should be (0.35, 0.2), got {pts[25]}"


def test_side_is_slow_at_the_ends():
    side = need(plotter, "side")
    pts = side((0.0, 0.0), (0.3, 0.0), 1.0, 0.02)
    first, middle = math.dist(pts[0], pts[1]), math.dist(pts[25], pts[26])
    assert first < middle / 10, f"the first step should be tiny next to the middle one, got {first:.4f} and {middle:.4f} m"


def test_square_closes():
    square = need(plotter, "square")
    pts = square((0.3, 0.2), 0.2, 1.0, 0.02)
    assert pts is not None and math.dist(pts[0], pts[-1]) < 1e-9, "the pen should end where it started"
    for k, c in enumerate([(0.3, 0.2), (0.5, 0.2), (0.5, 0.4), (0.3, 0.4)]):
        assert math.dist(pts[50 * k], c) < 1e-9, f"corner {k + 1} should be {c}, got {pts[50 * k]}"


def test_square_has_no_double_points():
    square = need(plotter, "square")
    pts = square((0.3, 0.2), 0.2, 1.0, 0.02)
    assert len(pts) == 201, f"4 sides of 50 steps and the start should give 201 points, got {len(pts)}"
    assert all(math.dist(a, b) > 1e-6 for a, b in zip(pts, pts[1:])), "two points in a row are the same"


def test_the_arm_draws_it():
    square, joint_plan = need(plotter, "square"), need(plotter, "joint_plan")
    pts = square((0.3, 0.2), 0.2, 1.0, 0.02)
    plan = joint_plan(pts)
    assert plan is not None and len(plan) == len(pts), f"expected one pair of angles per point, got {len(plan or [])}"
    viz.arm([list(q) for q in plan], (arm.L1, arm.L2), title="The pen's square")
    worst = max(math.dist(arm.forward(*q), p) for q, p in zip(plan, pts))
    assert worst < 1e-6, f"the pen should be on every point, got {worst:.4f} m off"
