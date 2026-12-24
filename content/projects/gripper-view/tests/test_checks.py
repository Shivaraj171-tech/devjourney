"""Checks for the gripper view project."""

import math

import poses
from lab import viz


def need(module, name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(module, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


I = [[float(i == j) for j in range(4)] for i in range(4)]


def times(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(4)) for j in range(4)] for i in range(4)]


def pose(turn, tip, x, y, z):
    """A turn about z, then a tip about x, at (x, y, z)."""
    c, s, d, e = math.cos(turn), math.sin(turn), math.cos(tip), math.sin(tip)
    return [[c, -s * d, s * e, x], [s, c * d, -c * e, y], [0.0, e, d, z], [0.0, 0.0, 0.0, 1.0]]


def same(got, want, what):
    ok = isinstance(got, (list, tuple)) and len(got) == 4 and all(len(r) == 4 for r in got)
    assert ok, f"{what}: expected 4 rows of 4 numbers, got {got!r}"
    for i in range(4):
        for j in range(4):
            assert abs(got[i][j] - want[i][j]) < 1e-9, (
                f"{what}: row {i}, column {j} should be {want[i][j]:.3f}, got {got[i][j]:.3f}")


GRIPPER = pose(0.7, math.pi, 0.5, 0.2, 0.6)
BOX = pose(-0.4, 0.0, 0.8, -0.1, 0.1)


def test_mul_multiplies_in_order():
    mul = need(poses, "mul")
    same(mul(I, GRIPPER), GRIPPER, "identity times a pose")
    same(mul(GRIPPER, BOX), times(GRIPPER, BOX), "A times B")


def test_shift_moves_a_point():
    shift = need(poses, "shift")
    same(shift(0.1, 0.2, 0.3), [[1, 0, 0, 0.1], [0, 1, 0, 0.2], [0, 0, 1, 0.3], [0, 0, 0, 1]], "shift(0.1, 0.2, 0.3)")


def test_turn_z_turns_anticlockwise():
    turn_z = need(poses, "turn_z")
    same(turn_z(math.pi / 2), [[0, -1, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], "a quarter turn")


def test_inverse_undoes_any_pose():
    inverse = need(poses, "inverse")
    for T in (I, GRIPPER, BOX, pose(2.0, 0.9, -0.3, 0.4, 1.1)):
        same(times(T, inverse(T)), I, "a pose times its inverse")


def test_box_seen_from_the_gripper():
    box_in_gripper = need(poses, "box_in_gripper")
    seen = box_in_gripper(GRIPPER, BOX)
    same(times(GRIPPER, seen), BOX, "the gripper's pose times your answer")
    viz.frames3d("view", [[I, GRIPPER, times(GRIPPER, seen)]], labels=["base", "gripper", "box, by your code"],
                 links=[(0, 1), (1, 2)], target=BOX, title="The box, reached through the gripper")
