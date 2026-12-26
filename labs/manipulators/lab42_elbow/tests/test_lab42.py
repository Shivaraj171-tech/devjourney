import numpy as np
import pytest

from labs.manipulators.toolbox import fk_dh, fk_dh_frames
from labs.manipulators.toolbox.robots import ARM7_DH, ARM7_FORE, ARM7_Q_MAX, ARM7_Q_MIN, ARM7_UPPER
from labs.manipulators.toolbox.seven import Q_HOME, hand_line, inside_limits, pipe_gap, ride
from labs.manipulators.toolbox.sim import mujoco_available

needs_mujoco = pytest.mark.skipif(not mujoco_available(), reason="optional: needs mujoco")
SHOULDER = np.array([0, 0, 0.30])


def test_wrist_point(impl, rng):
    for q in rng.uniform(ARM7_Q_MIN, ARM7_Q_MAX, (5, 7)):
        frames = fk_dh_frames(ARM7_DH, q)
        np.testing.assert_allclose(impl.wrist_point(frames[-1]), frames[5][:3, 3], atol=1e-12)


def test_elbow_circle_and_points(impl):
    W = np.array([0.4, 0.2, 0.5])
    centre, radius, up, side = impl.elbow_circle(W)
    axis = (W - SHOULDER) / np.linalg.norm(W - SHOULDER)
    np.testing.assert_allclose([up @ axis, side @ axis, up @ side], 0, atol=1e-12)
    np.testing.assert_allclose(np.cross(axis, up), side, atol=1e-12)
    assert up[2] > 0
    for psi in (0.0, 1.0, -2.5):
        E = impl.elbow_point(W, psi)
        assert np.linalg.norm(E - SHOULDER) == pytest.approx(ARM7_UPPER) and np.linalg.norm(W - E) == pytest.approx(ARM7_FORE)
        assert impl.elbow_angle(E, W) == pytest.approx(psi)
    assert impl.elbow_point(W, 0.0)[2] == max(impl.elbow_point(W, p)[2] for p in np.linspace(-3, 3, 61)), "psi = 0 is the highest point"
    with pytest.raises(ValueError):
        impl.elbow_circle(SHOULDER + [0.8, 0, 0])


def test_aim(impl, rng):
    for v in rng.standard_normal((6, 3)):
        v /= np.linalg.norm(v)
        for sign in (1, -1):
            a, b = impl.aim(v, sign)
            np.testing.assert_allclose([np.cos(a) * np.sin(b), np.sin(a) * np.sin(b), np.cos(b)], v, atol=1e-12)
            assert sign * b >= 0


def test_all_eight(impl, rng):
    for q in rng.uniform(ARM7_Q_MIN, ARM7_Q_MAX, (20, 7)):
        frames = fk_dh_frames(ARM7_DH, q)
        T, W = frames[-1], frames[5][:3, 3]
        psi = impl.elbow_angle(frames[3][:3, 3], W)
        solutions = impl.ik7(T, psi)
        assert len(solutions) == 8
        for s in solutions:
            got = fk_dh_frames(ARM7_DH, s)
            np.testing.assert_allclose(got[-1], T, atol=1e-9, err_msg="the hand")
            np.testing.assert_allclose(got[3][:3, 3], frames[3][:3, 3], atol=1e-9, err_msg="the elbow")
        assert [tuple(np.sign(s[[1, 3, 5]])) for s in solutions[:3]] == [(1, 1, 1), (1, 1, -1), (1, -1, 1)], "the order of the signs"
        away = [np.abs((s - q + np.pi) % (2 * np.pi) - np.pi).max() for s in solutions]
        assert min(away) < 1e-6, "one of them is the pose we started from"


def test_joint_path_has_no_jumps(impl):
    T = fk_dh(ARM7_DH, Q_HOME)
    psis = np.linspace(0, 4 * np.pi, 400)
    Q = impl.joint_path([T] * 400, psis, 0)
    assert Q.shape == (400, 7) and np.abs(np.diff(Q, axis=0)).max() < 0.3, "twice around, and no angle jumps by 2 pi"
    np.testing.assert_allclose(Q[0], Q_HOME, atol=1e-9)


def test_plan_elbow(impl):
    free = np.array([[c == "." for c in row] for row in ("......", "..##..", "..##..", ".####.", "......")])
    assert impl.plan_elbow(free, 0) == [0, 0, 0, 0, 0]
    way = impl.plan_elbow(free, 2)
    assert way[0] == 2 and all(free[r, c] for r, c in enumerate(way)) and way[1] == 1
    way = impl.plan_elbow(free, 3, 1)
    assert way[1] in (4, 5) and way[3] == 5 and np.abs(np.diff(way)).max() == 1, "the nearest way is to the right, one column at a time"
    assert impl.plan_elbow(free[1:], 2) is None, "the start isn't free"
    around = np.array([[c == "." for c in row] for row in (".#...#", "###..#", "#....#")])
    assert impl.plan_elbow(around, 0, 1) is None
    assert impl.plan_elbow(around, 0, 2) == [0, 4, 4], "column 4 is two steps from column 0, because the columns are a circle"
    ramp = np.ones((4, 9), dtype=bool)
    ramp[3] = np.arange(9) == 3
    assert impl.plan_elbow(ramp, 0) == [0, 1, 2, 3], "three small steps cost 3, one of 3 would cost 9"


@needs_mujoco
def test_the_elbow_swings_and_the_hand_stays(impl):
    T = fk_dh(ARM7_DH, Q_HOME)
    psis = np.radians(60) * np.sin(np.linspace(0, 2 * np.pi, 601))
    seen, hands, _ = ride(impl.joint_path([T] * 601, psis, 0), 6.0)
    elbows = np.array([fk_dh_frames(ARM7_DH, q)[3][:3, 3] for q in seen[::20]])
    assert np.ptp(elbows[:, 1]) > 0.35, "the elbow travels"
    assert np.linalg.norm(hands[:, :3, 3] - T[:3, 3], axis=1).max() < 0.008, "the hand stays, up to the servos' lag"


@needs_mujoco
def test_under_the_pipe(impl):
    poses, psis = hand_line(61), 2 * np.pi * np.arange(48) / 48
    free = impl.elbow_map(poses, psis, 0, lambda q: inside_limits(q) and pipe_gap(q) > 0.02)
    assert free.shape == (61, 48) and free[0, 0] and not free[:, 0].all(), "with the elbow up it can start, but not finish"
    way = impl.plan_elbow(free, 0)
    assert way is not None
    fine, at = hand_line(601), np.linspace(0, 60, 601)
    Q = impl.joint_path(fine, np.interp(at, np.arange(61), np.unwrap(psis[way])), 0)
    _, hands, gap = ride(Q, 6.0)
    assert gap > 0.01, f"planned with 20 mm to spare, and the MuJoCo arm had {1000 * gap:.0f} mm"
    assert np.linalg.norm(hands[:, :3, 3] - np.array(fine)[:, :3, 3], axis=1).max() < 0.006
    assert ride(impl.joint_path(fine, np.zeros(601), 0), 6.0)[2] < 0, "with the elbow up it goes through the pipe"
