import numpy as np
import pytest

from labs.manipulators.toolbox import UR5E_DH, clearance, edge_free_certified, reach_bounds
from labs.manipulators.toolbox.robots import UR5E_Q_MAX, UR5E_Q_MIN, UR5E_QD_MAX, UR5E_QDD_MAX
from labs.manipulators.toolbox.scene import OBSTACLES, PAIRS, Q_GOAL, Q_START, RADII, TABLE_Z, scene_mjcf
from labs.manipulators.toolbox.sim import mujoco_available

needs_mujoco = pytest.mark.skipif(not mujoco_available(), reason="optional: needs mujoco")
REACH = reach_bounds(UR5E_DH)
MARGIN = 0.02


def arm_edge_ok(p, q):
    return edge_free_certified(p, q, lambda x: clearance(UR5E_DH, x, RADII, OBSTACLES, TABLE_Z, PAIRS) - MARGIN, REACH, 5e-3)


def wall_ok(p, q):
    """A point in the square [0, 3]^2 with a wall at x = 1.5 that has a door at y in [2.4, 2.8]."""
    if (p[0] - 1.5) * (q[0] - 1.5) > 0:
        return True
    if p[0] == q[0]:
        return False
    y = p[1] + (q[1] - p[1]) * (1.5 - p[0]) / (q[0] - p[0])
    return bool(2.4 < y < 2.8)


def test_steer_and_nearest(impl):
    np.testing.assert_allclose(impl.steer([0, 0], [3, 4], 1.0), [0.6, 0.8], err_msg="one step of length 1")
    goal = np.array([0.3, 0.4])
    got = impl.steer([0, 0], goal, 1.0)
    np.testing.assert_allclose(got, goal, err_msg="closer than a step: go all the way")
    assert got is not goal, "return a copy, or a later change to one node changes another"
    assert impl.nearest([np.array([0.0, 0]), np.array([2.0, 0]), np.array([5.0, 0])], np.array([2.9, 1])) == 1


def test_extend_and_branch(impl):
    tree = {"q": [np.zeros(2), np.array([1.0, 0])], "parent": [None, 0]}
    assert impl.extend(tree, np.array([3.0, 0]), 0.25, lambda p, q: False) is None and len(tree["q"]) == 2, "blocked: no new node"
    i = impl.extend(tree, np.array([3.0, 0]), 0.25, lambda p, q: True)
    assert i == 2 and tree["parent"] == [None, 0, 1], "it grows from the nearest node, number 1"
    np.testing.assert_allclose(impl.branch(tree, i), [[0, 0], [1, 0], [1.25, 0]], err_msg="from the root to the node")


def test_rrt_connect_finds_the_door(impl):
    start, goal = np.array([0.5, 0.5]), np.array([2.5, 0.5])
    for seed in range(5):
        path, nodes = impl.rrt_connect(start, goal, wall_ok, np.zeros(2), np.full(2, 3.0), np.random.default_rng(seed), step=0.3)
        assert path is not None, "there is a way through the door"
        np.testing.assert_allclose([path[0], path[-1]], [start, goal], err_msg="from start to goal, also when the trees were swapped")
        assert all(wall_ok(p, q) for p, q in zip(path, path[1:])), "a piece goes through the wall"
        assert max(np.linalg.norm(q - p) for p, q in zip(path, path[1:])) <= 0.3 + 1e-9, "no piece is longer than a step"
        assert nodes >= len(path)


def test_rrt_connect_gives_up(impl):
    path, nodes = impl.rrt_connect([0.5, 0.5], [2.5, 0.5], lambda p, q: (p[0] < 1.5) == (q[0] < 1.5), np.zeros(2), np.full(2, 3.0),
                                   np.random.default_rng(0), step=0.3, max_iters=200)
    assert path is None and nodes > 50, "no door: return None after max_iters"


def test_shortcut(impl):
    corner = [np.array([0.0, 0]), np.array([1.0, 0]), np.array([1.0, 1]), np.array([2.0, 1])]
    short = impl.shortcut(corner, lambda p, q: True, np.random.default_rng(0), 200)
    np.testing.assert_allclose([short[0], short[-1]], [corner[0], corner[-1]], err_msg="the ends stay")
    assert impl.path_length(short) < 2.4, "3.0 before. The straight line is 2.24"
    same = impl.shortcut(corner, lambda p, q: False, np.random.default_rng(0), 50)
    np.testing.assert_allclose(same, corner, err_msg="nothing is free, so nothing changes")


def test_time_path_respects_the_limits(impl):
    path = [np.zeros(2), np.array([1.0, -0.2]), np.array([1.0, -0.2]), np.array([1.0, 0.9])]
    dt, v, a = 0.002, np.array([1.0, 2.0]), np.array([4.0, 5.0])
    Q = np.asarray(impl.time_path(path, v, a, dt))
    np.testing.assert_allclose([Q[0], Q[-1]], [path[0], path[-1]], atol=1e-12)
    qd = np.diff(Q, axis=0) / dt
    qdd = np.diff(qd, axis=0) / dt
    assert np.all(np.abs(qd) <= v * 1.001) and np.all(np.abs(qdd) <= a * 1.02)
    first = np.sqrt(((Q - path[1]) ** 2).sum(1)).argmin() * dt
    assert first == pytest.approx(1.875, abs=0.03), "joint 1 needs 1.875 s for 1 rad at 1 rad/s"


def test_plan_for_the_arm(impl):
    assert not arm_edge_ok(Q_START, Q_GOAL), "(sanity) the straight move hits the posts"
    rng = np.random.default_rng(1)
    path, _ = impl.rrt_connect(Q_START, Q_GOAL, arm_edge_ok, UR5E_Q_MIN, UR5E_Q_MAX, rng)
    assert path is not None
    short = impl.shortcut(path, arm_edge_ok, rng)
    assert impl.path_length(short) < 0.9 * impl.path_length(path)
    assert all(arm_edge_ok(p, q) for p, q in zip(short, short[1:]))


@needs_mujoco
def test_mujoco_drives_it_without_touching(impl):
    import mujoco
    rng = np.random.default_rng(2)
    path, _ = impl.rrt_connect(Q_START, Q_GOAL, arm_edge_ok, UR5E_Q_MIN, UR5E_Q_MAX, rng)
    Q = impl.time_path(impl.shortcut(path, arm_edge_ok, rng), UR5E_QD_MAX, UR5E_QDD_MAX)
    model = mujoco.MjModel.from_xml_string(scene_mjcf())
    seen, worst = impl.execute(model, Q, 0.01)
    assert np.abs(seen[-1] - Q_GOAL).max() < 1e-3, "after settling the arm is at the goal"
    lag = np.abs(seen[:len(Q) - 1] - Q[1:]).max()
    assert 0.001 < lag < 0.1, f"the servos follow a little behind, {lag:.3f} rad at most"
    assert worst > 0.005, f"planned with 20 mm to spare, but the smallest distance was {1000 * worst:.1f} mm"
    straight = impl.time_path([Q_START, Q_GOAL], UR5E_QD_MAX, UR5E_QDD_MAX)
    assert impl.execute(model, straight, 0.01)[1] < 0, "and the straight move does hit something"
