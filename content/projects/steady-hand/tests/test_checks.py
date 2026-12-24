"""Checks for the steady hand project."""

import math

import drive
from lab import viz


def need(module, name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(module, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


def hand(q1, q2):
    return 0.5 * math.cos(q1) + 0.4 * math.cos(q1 + q2), 0.5 * math.sin(q1) + 0.4 * math.sin(q1 + q2)


def slope(q1, q2):
    """The Jacobian by nudging each joint a little both ways."""
    h, cols = 1e-6, []
    for d1, d2 in ((h, 0), (0, h)):
        (x1, y1), (x0, y0) = hand(q1 + d1, q2 + d2), hand(q1 - d1, q2 - d2)
        cols.append(((x1 - x0) / (2 * h), (y1 - y0) / (2 * h)))
    return [[cols[0][0], cols[1][0]], [cols[0][1], cols[1][1]]]


POSES = [(0.3, 1.2), (-0.8, 2.0), (1.5, -1.1)]


def test_jacobian_matches_small_nudges():
    jacobian = need(drive, "jacobian")
    for q in POSES:
        got, want = jacobian(*q), slope(*q)
        assert got is not None and len(got) == 2 and len(got[0]) == 2, f"expected 2 rows of 2 numbers, got {got!r}"
        for i in range(2):
            for j in range(2):
                assert abs(got[i][j] - want[i][j]) < 1e-5, (
                    f"at q = {q}, row {i}, column {j} should be {want[i][j]:.3f}, got {got[i][j]:.3f}")


def test_joint_speeds_give_the_wanted_hand_speed():
    joint_speeds = need(drive, "joint_speeds")
    for q in POSES:
        out = joint_speeds(*q, 0.1, -0.05)
        assert out is not None, f"q = {q} is not a stuck pose, but got None"
        J = slope(*q)
        v = [J[i][0] * out[0] + J[i][1] * out[1] for i in range(2)]
        assert abs(v[0] - 0.1) < 1e-6 and abs(v[1] + 0.05) < 1e-6, (
            f"at q = {q} the hand should move at (0.1, -0.05), got ({v[0]:.3f}, {v[1]:.3f})")


def test_joint_speeds_refuses_a_stuck_arm():
    joint_speeds = need(drive, "joint_speeds")
    for q2 in (0.0, math.pi, 0.02, -0.02):
        got = joint_speeds(0.4, q2, 0.1, 0.0)
        assert got is None, f"with q2 = {q2:.2f} the arm is nearly stuck: expected None, got {got}"


def test_torques_hold_a_force():
    torques = need(drive, "torques")
    for q in POSES:
        got, J = torques(*q, 3.0, -10.0), slope(*q)
        want = [J[0][j] * 3.0 + J[1][j] * -10.0 for j in range(2)]
        assert got is not None and all(abs(g - w) < 1e-4 for g, w in zip(got, want)), (
            f"at q = {q} expected ({want[0]:.2f}, {want[1]:.2f}) N m, got {got}")


def test_follow_draws_a_straight_line():
    follow = need(drive, "follow")
    path = follow(-0.2, 1.6, 0.0, 0.1, 3.0, 0.01)
    assert isinstance(path, list) and len(path) == 301, f"expected 301 poses (the start and 300 steps), got {len(path or [])}"
    x0, y0 = hand(*path[0])
    viz.arm([list(q) for q in path], (0.5, 0.4), target=(x0, y0 + 0.3), title="Joystick up, 0.1 m/s for 3 s")
    x1, y1 = hand(*path[-1])
    assert abs(x1 - x0) < 0.003 and abs(y1 - y0 - 0.3) < 0.003, (
        f"the hand should move (0, 0.3) m, got ({x1 - x0:.3f}, {y1 - y0:.3f})")


def test_follow_stops_in_time():
    follow = need(drive, "follow")
    path = follow(0.0, 1.0, 0.2, 0.0, 5.0, 0.01)
    assert isinstance(path, list) and 1 < len(path) < 501, "the arm runs out of reach here, so the path should end early"
    assert all(abs(0.2 * math.sin(q2)) >= 0.01 for _, q2 in path[:-1]), (
        "the path goes on after a nearly stuck pose: it should end at the first one")
