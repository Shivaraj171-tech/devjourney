import numpy as np
import pytest

from labs.manipulators.toolbox import UR5E_DH, fk_dh_frames
from labs.manipulators.toolbox.scene import OBSTACLES, PAIRS, Q_GOAL, Q_START, RADII, TABLE_Z, mujoco_clearance, scene_mjcf
from labs.manipulators.toolbox.sim import mujoco_available

needs_mujoco = pytest.mark.skipif(not mujoco_available(), reason="optional: needs mujoco")


def grid_distance(p1, q1, p2, q2, n=400):
    s = np.linspace(0, 1, n)[:, None]
    a, b = p1 + s * (q1 - p1), p2 + s * (q2 - p2)
    return np.sqrt(((a[:, None] - b[None]) ** 2).sum(-1)).min()


def test_closest_on_segments(impl, rng):
    X, Y, Z = np.eye(3)
    O = np.zeros(3)
    c1, c2 = impl.closest_on_segments(-X, X, Z - Y, Z + Y)
    np.testing.assert_allclose([c1, c2], [O, Z], atol=1e-12, err_msg="crossing at right angles, 1 m apart")
    c1, c2 = impl.closest_on_segments(O, X, 3 * X + Y, 5 * X + Y)
    np.testing.assert_allclose([c1, c2], [X, 3 * X + Y], atol=1e-12, err_msg="the ends are closest: clamp to the segments")
    for args in ((O, X, Y, X + Y), (O, X, X + Y, Y)):
        c1, c2 = impl.closest_on_segments(*args)
        assert np.linalg.norm(c1 - c2) == pytest.approx(1.0), "parallel segments: any matching pair is fine, 1 m apart"
    c1, c2 = impl.closest_on_segments(O, O, X, X)
    np.testing.assert_allclose([c1, c2], [O, X], err_msg="both segments are points")
    c1, c2 = impl.closest_on_segments(Y, Y, -X, X)
    np.testing.assert_allclose([c1, c2], [Y, O], atol=1e-12, err_msg="the first one is a point")
    c1, c2 = impl.closest_on_segments(-X, X, Y, Y)
    np.testing.assert_allclose([c1, c2], [O, Y], atol=1e-12, err_msg="the second one is a point")
    for _ in range(40):
        p = rng.uniform(-1, 1, (4, 3))
        c1, c2 = impl.closest_on_segments(*p)
        d, want = np.linalg.norm(np.subtract(c1, c2)), grid_distance(*p)
        assert d <= want + 1e-9 and d >= want - 0.01, f"distance {d:.4f}, a fine grid of point pairs finds {want:.4f}"


def test_capsule_distance(impl):
    X, Z = np.eye(3)[0], np.eye(3)[2]
    a = (np.zeros(3), Z, 0.1)
    assert impl.capsule_distance(a, (X, X + Z, 0.2)) == pytest.approx(0.7)
    assert impl.capsule_distance(a, (0.25 * X, 0.25 * X, 0.2)) == pytest.approx(-0.05), "overlap: the gap is negative"


def test_arm_capsules_and_clearance(impl):
    caps = impl.arm_capsules(UR5E_DH, Q_START, RADII)
    p = [T[:3, 3] for T in fk_dh_frames(UR5E_DH, Q_START)]
    assert len(caps) == 6
    np.testing.assert_allclose(caps[1][0], p[1], err_msg="link 2 starts at DH frame 1")
    np.testing.assert_allclose(caps[1][1], p[2], err_msg="link 2 ends at DH frame 2")
    assert caps[1][2] == RADII[1]
    args = (RADII, OBSTACLES, TABLE_Z, PAIRS)
    assert impl.clearance(UR5E_DH, Q_START, *args) == pytest.approx(0.08146, abs=1e-5)
    low = Q_START + [0, 0.75, 0, 0, 0, 0]
    assert impl.clearance(UR5E_DH, low, RADII, [], TABLE_Z, []) < 0, "the hand is below the table top here"
    folded = np.array([0, -1.5, 3.0, 0, 0, 0])
    assert impl.clearance(UR5E_DH, folded, RADII, [], -9.0, PAIRS) < 0, "the forearm hits the arm itself here"


@needs_mujoco
def test_clearance_agrees_with_mujoco(impl, rng):
    import mujoco
    model = mujoco.MjModel.from_xml_string(scene_mjcf())
    data = mujoco.MjData(model)
    for q in rng.uniform(-np.pi, np.pi, (100, 6)):
        data.qpos[:] = q
        mujoco.mj_kinematics(model, data)
        assert impl.clearance(UR5E_DH, q, RADII, OBSTACLES, TABLE_Z, PAIRS) == pytest.approx(mujoco_clearance(model, data), abs=1e-9)


def test_motion_bound(impl, rng):
    reach = np.asarray(impl.reach_bounds(UR5E_DH))
    np.testing.assert_allclose(reach, [1.1498, 1.1498, 0.7248, 0.1993, 0.0996, 0.0], atol=1e-9)
    assert impl.motion_bound([0.1, -0.1, 0, 0, 0, 0], reach) == pytest.approx(0.22996), "signs don't cancel"
    for _ in range(200):
        q, dq = rng.uniform(-np.pi, np.pi, 6), rng.uniform(-0.3, 0.3, 6)
        a, b = (np.array([T[:3, 3] for T in fk_dh_frames(UR5E_DH, x)]) for x in (q, q + dq))
        assert np.linalg.norm(a - b, axis=1).max() <= impl.motion_bound(dq, reach) + 1e-12


def test_edge_checks_on_a_line(impl):
    """One joint, 1 m from its axis to the tip. The gap is the distance to a thin wall at 0.5 rad."""
    calls = []

    def gap(q):
        calls.append(float(q[0]))
        return abs(q[0] - 0.5) - 0.01

    assert impl.edge_free_sampled([0.0], [0.4], gap, 0.1) and not impl.edge_free_sampled([0.0], [1.0], gap, 0.1)
    calls.clear()
    assert impl.edge_free_sampled([0.0], [0.9], gap, 0.3), "steps of 0.3 jump over the wall, so this check misses it"
    np.testing.assert_allclose(sorted(calls), [0, 0.3, 0.6, 0.9], atol=1e-12)
    assert not impl.edge_free_certified([0.0], [0.9], gap, np.array([1.0])), "the certified check must not miss it"
    assert impl.edge_free_certified([0.0], [0.48], gap, np.array([1.0])), "this move stops 1 cm before the wall"
    calls.clear()
    assert impl.edge_free_certified([0.0], [0.1], gap, np.array([1.0])) and len(calls) == 1, "far from the wall one look is enough"


def test_edge_checks_on_the_arm(impl):
    def gap(q):
        return impl.clearance(UR5E_DH, q, RADII, OBSTACLES, TABLE_Z, PAIRS)

    reach = impl.reach_bounds(UR5E_DH)
    past_the_post = Q_START + 0.4 * (Q_GOAL - Q_START)
    assert gap(Q_START) > 0 and gap(past_the_post) > 0
    assert impl.edge_free_sampled(Q_START, past_the_post, gap, 0.5), "with 0.5 rad steps no sample touches the post"
    assert not impl.edge_free_certified(Q_START, past_the_post, gap, reach), "but the arm does go through it"
    assert impl.edge_free_certified(Q_START, Q_START + [0, -0.4, 0.3, 0, 0, 0.5], gap, reach)
