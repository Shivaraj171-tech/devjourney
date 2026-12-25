import numpy as np
import pytest

from labs.manipulators.toolbox.robots import UR5E_Q_MAX, UR5E_Q_MIN, UR5E_QD_MAX
from labs.manipulators.toolbox.sim import mujoco_available
from labs.manipulators.toolbox.urdf import ARM_JOINTS, PretendDriver

needs_mujoco = pytest.mark.skipif(not mujoco_available(), reason="optional: needs mujoco")
Q0 = np.array([-0.5, -1.0, 1.4, -1.9, -1.57, 0.0])
Q1 = np.array([1.2, -1.2, 1.7, -2.0, -1.57, 0.5])
LIMITS = (UR5E_Q_MIN, UR5E_Q_MAX, UR5E_QD_MAX)


def quintic(T, n=5):
    """Q0 to Q1 in T seconds, as n points of a quintic."""
    s = np.linspace(0, 1, n)
    return {"names": list(ARM_JOINTS), "t": s * T, "q": Q0 + np.outer(10 * s**3 - 15 * s**4 + 6 * s**5, Q1 - Q0),
            "qd": np.outer(30 * s**2 - 60 * s**3 + 30 * s**4, Q1 - Q0) / T}


def one_joint(t, q, qd):
    return {"names": ["j"], "t": np.array(t, float), "q": np.array(q, float)[:, None], "qd": np.array(qd, float)[:, None]}


def test_reorder(impl):
    msg = {"names": ["b", "a"], "t": [0, 1], "q": [[2, 1], [20, 10]], "qd": [[0.2, 0.1], [0, 0]]}
    got = impl.reorder(msg, ("a", "b"))
    assert got["names"] == ["a", "b"]
    np.testing.assert_allclose(got["q"], [[1, 2], [10, 20]])
    np.testing.assert_allclose(got["qd"], [[0.1, 0.2], [0, 0]], err_msg="the speeds move with their joints")
    assert msg["names"] == ["b", "a"], "leave the message you got as it is"


def test_sample(impl):
    traj = one_joint([0, 1, 3], [0, 1, 1], [0, 1, 0])
    for t, q, qd in ((-1, 0, 0), (0, 0, 0), (1, 1, 1), (3, 1, 0), (9, 1, 0), (0.5, 0.375, 1.25), (2, 1.25, -0.25)):
        got = impl.sample(traj, t)
        np.testing.assert_allclose([got[0][0], got[1][0]], [q, qd], atol=1e-12, err_msg=f"t = {t}")
    h = 1e-6
    for t in (0.2, 0.9, 1.7, 2.9):
        slope = (impl.sample(traj, t + h)[0] - impl.sample(traj, t - h)[0]) / (2 * h)
        np.testing.assert_allclose(impl.sample(traj, t)[1], slope, atol=1e-6, err_msg="qd must be the slope of q")


def test_peak_speeds(impl):
    rest = one_joint([0, 1], [0, 1], [0, 0])
    assert impl.peak_speeds(rest)[0] == pytest.approx(1.5), "both points say speed 0, but in between the joint reaches 1.5"
    traj = quintic(3.0, 4)
    fine = np.max([np.abs(impl.sample(traj, t)[1]) for t in np.linspace(0, 3, 3001)], axis=0)
    np.testing.assert_allclose(impl.peak_speeds(traj), fine, atol=1e-4)
    line = one_joint([0, 2], [0, 1], [0.5, 0.5])
    assert impl.peak_speeds(line)[0] == pytest.approx(0.5), "steady speed: no parabola, nothing to divide by"


def test_problems(impl):
    good = quintic(3.0)
    assert impl.problems(good, Q0, *LIMITS) == []
    assert impl.problems(good, Q0 + 0.2, *LIMITS) == ["start"], "the arm isn't where the trajectory begins"
    assert impl.problems({**good, "t": good["t"][::-1]}, Q0, *LIMITS) == ["times"]
    assert impl.problems({**good, "t": good["t"] - 1}, Q0, *LIMITS) == ["times"]
    assert impl.problems({**good, "t": np.array([0, 1, 1, 2, 3.0])}, Q0, *LIMITS) == ["times"], "two points at the same time"
    far = {**good, "q": good["q"] + np.array([0, 0, 0, 0, 0, 1.0]) * np.linspace(0, 4, 5)[:, None]}
    assert impl.problems(far, Q0, *LIMITS) == ["position"]
    assert impl.problems(quintic(0.8), Q0, *LIMITS) == ["speed"]
    hidden = {**quintic(0.8), "qd": np.zeros((5, 6))}
    assert impl.problems(hidden, Q0, *LIMITS) == ["speed"], "every point says speed 0. Look between the points"


def test_slowing_down(impl):
    fast = quintic(0.8)
    slow = impl.slow_down(fast, 2.0)
    for t in (0.1, 0.33, 0.7):
        (q, qd), (q2, qd2) = impl.sample(fast, t), impl.sample(slow, 2 * t)
        np.testing.assert_allclose(q2, q, atol=1e-12, err_msg="the same path, later")
        np.testing.assert_allclose(qd2, qd / 2, atol=1e-12)
    first = impl.slow_enough(fast, UR5E_QD_MAX, 0.25)
    assert np.max(impl.peak_speeds(first) / UR5E_QD_MAX) == pytest.approx(0.25)
    calm = quintic(6.0)
    np.testing.assert_allclose(impl.slow_enough(calm, UR5E_QD_MAX)["t"], calm["t"], err_msg="never make it faster")


@needs_mujoco
def test_follow_succeeds(impl):
    driver = PretendDriver(Q0)
    r = impl.follow(driver, quintic(2.0))
    assert r["status"] == "succeeded" and 2.0 - 1e-6 <= r["t"] < 2.2
    np.testing.assert_allclose(r["q"], Q1, atol=0.01, err_msg="angles in the trajectory's order, not the driver's")


@needs_mujoco
def test_follow_stops_at_a_wall(impl):
    driver = PretendDriver(Q0, wall=True)
    r = impl.follow(driver, quintic(4.0))
    assert r["status"] == "path_tolerance" and r["t"] < 2.5
    for _ in range(100):
        driver.step(0.01)
    assert np.abs(driver.data.qpos - r["q"]).max() < 0.02, "after stopping, the arm stays where it was"
    blind = PretendDriver(Q0, wall=True)
    assert impl.follow(blind, quintic(4.0), path_tol=99.0)["status"] == "goal_tolerance"
    assert driver.wall_impulse < 0.2 * blind.wall_impulse, "stopping spares the wall most of the push"


@needs_mujoco
def test_follow_stops_on_old_news(impl):
    driver = PretendDriver(Q0, freeze_at=0.5)
    r = impl.follow(driver, quintic(6.0))
    assert r["status"] == "stale" and 0.55 < r["t"] < 0.65, "the last state is from 0.5 s, so 0.1 s later it is too old"
