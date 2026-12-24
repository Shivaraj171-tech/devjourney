"""Checks for the any-arm project. UR7e: nominal DH values, as in Module 2 (kin/ur5e.py)."""

import math

import chain
from lab import viz


def need(module, name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(module, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


FLAT = [(0.5, 0, 0, 0), (0.4, 0, 0, 0)]
UR7E = [
    (0, math.pi / 2, 0.1625, 0),
    (-0.425, 0, 0, 0),
    (-0.3922, 0, 0, 0),
    (0, math.pi / 2, 0.1333, 0),
    (0, -math.pi / 2, 0.0997, 0),
    (0, 0, 0.0996, 0),
]


def close(got, want, what):
    ok = isinstance(got, (list, tuple)) and len(got) == len(want)
    assert ok, f"{what}: expected {len(want)} numbers, got {got!r}"
    assert all(abs(g - w) < 1e-6 for g, w in zip(got, want)), (
        f"{what}: expected {tuple(round(w, 4) for w in want)}, got {tuple(round(g, 4) for g in got)}")


def rows(got, want, what):
    assert isinstance(got, (list, tuple)) and len(got) == 4, f"{what}: expected 4 rows, got {got!r}"
    for i in range(4):
        close(got[i], want[i], f"{what}, row {i}")


def test_mul_multiplies_in_order():
    mul = need(chain, "mul")
    turn = [[0, -1, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]
    move = [[1, 0, 0, 2], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]
    rows(mul(turn, move), [[0, -1, 0, 0], [1, 0, 0, 2], [0, 0, 1, 0], [0, 0, 0, 1]], "turn times move")


def test_link_of_a_plain_turn():
    link = need(chain, "link")
    rows(link(0.5, 0, 0, math.pi / 2), [[0, -1, 0, 0], [1, 0, 0, 0.5], [0, 0, 1, 0], [0, 0, 0, 1]], "link(0.5, 0, 0, 90°)")


def test_link_with_all_four_numbers():
    link = need(chain, "link")
    rows(link(2, math.pi / 2, 3, 0), [[1, 0, 0, 2], [0, 0, -1, 0], [0, 1, 0, 3], [0, 0, 0, 1]], "link(2, 90°, 3, 0)")


def test_two_joint_arm():
    poses = need(chain, "poses")
    out = poses(FLAT, [math.pi / 2, -math.pi / 2])
    assert isinstance(out, (list, tuple)) and len(out) == 2, f"expected a list of 2 poses, got {out!r}"
    close([out[0][0][3], out[0][1][3]], [0, 0.5], "the elbow")
    close([out[1][0][3], out[1][1][3]], [0.4, 0.5], "the hand")


def test_poses_has_one_entry_per_joint():
    poses = need(chain, "poses")
    out = poses([(1, 0, 0, math.pi / 2)] * 3, [0, 0, 0])
    assert len(out) == 3, f"expected 3 poses, got {len(out)}"
    close([out[2][0][3], out[2][1][3]], [-1, 0], "three quarter turns made of offsets")


def test_ur7e_hand():
    hand, poses = need(chain, "hand"), need(chain, "poses")
    close(hand(UR7E, [0] * 6), (-0.8172, -0.2329, 0.0628), "the UR7e with every joint at 0")
    goal = [0.4, -1.3, 1.6, -1.8, -1.5, 0.3]
    moves = [[g * k / 60 for g in goal] for k in range(61)]
    viz.arm3d([poses(UR7E, q) for q in moves], local=False, title="Your code places all six joints")
