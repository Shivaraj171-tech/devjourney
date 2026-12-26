import numpy as np
import pytest

from labs.manipulators.toolbox import fk_dh
from labs.manipulators.toolbox.robots import ARM7_DH, ARM7_Q_MAX, ARM7_Q_MIN
from labs.manipulators.toolbox.seven import Q_HOME, circle_plan
from labs.manipulators.toolbox.sim import KinematicSim, MujocoSim, mujoco_available

needs_mujoco = pytest.mark.skipif(not mujoco_available(), reason="optional: needs mujoco")
LAP, DT = 4.0, 0.02
A_LAP = int(LAP / DT)


@pytest.fixture
def J():
    return KinematicSim(ARM7_DH, Q_HOME + [0.1, 0.0, 0.4, 0.1, -0.3, 0.0, 0.2]).jacobian()


def test_least(impl, J, rng):
    V = rng.standard_normal(6)
    qd = impl.least(J, V)
    np.testing.assert_allclose(J @ qd, V, atol=1e-10, err_msg="the hand gets exactly V")
    np.testing.assert_allclose(qd, np.linalg.pinv(J) @ V, atol=1e-9, err_msg="and no other joint speeds that do this are smaller")


def test_self_motion(impl, J):
    s = impl.self_motion(J)
    assert s.shape == (7,) and np.linalg.norm(s) == pytest.approx(1)
    np.testing.assert_allclose(J @ s, 0, atol=1e-12, err_msg="the hand must not move")


def test_a_wish_never_moves_the_hand(impl, J, rng):
    V, wish = rng.standard_normal(6), rng.standard_normal(7)
    qd = impl.with_wish(J, V, wish)
    np.testing.assert_allclose(J @ qd, V, atol=1e-10, err_msg="the hand still gets V, whatever the wish is")
    s = np.linalg.svd(J)[2][-1]
    assert s @ qd == pytest.approx(s @ wish), "along the self-motion the wish is fulfilled completely"


def test_least_weighted(impl, J, rng):
    V = rng.standard_normal(6)
    np.testing.assert_allclose(impl.least_weighted(J, V, np.ones(7)), np.linalg.pinv(J) @ V, atol=1e-9, err_msg="equal costs are the old formula")
    costs = np.array([50.0, 1, 1, 1, 1, 1, 1])
    qd = impl.least_weighted(J, V, costs)
    np.testing.assert_allclose(J @ qd, V, atol=1e-9)
    s = np.linalg.svd(J)[2][-1]
    assert (costs * qd) @ s == pytest.approx(0, abs=1e-9), "no step along the self-motion would make it cheaper"
    assert abs(qd[0]) < abs((np.linalg.pinv(J) @ V)[0]), "a dear joint turns less"


def test_to_middle(impl):
    np.testing.assert_allclose(impl.to_middle(np.array([1.0, 0.0]), np.array([0.0, -2.0]), np.array([4.0, 2.0]), 3.0), [3.0, 0.0],
                               err_msg="the middle of 0..4 is 2, not 0")


def test_two_tasks(impl, J, rng):
    V, stop_first = rng.standard_normal(6), np.eye(7)[0]
    qd = impl.two_tasks(J, V, stop_first, 0.2)
    np.testing.assert_allclose(J @ qd, V, atol=1e-9, err_msg="the first task may never suffer")
    assert qd[0] == pytest.approx(0.2, abs=1e-3), "joint 1 turns as asked, thanks to the joint to spare"
    qd = impl.two_tasks(J, V, np.eye(7)[:3], np.zeros(3))
    np.testing.assert_allclose(J @ qd, V, atol=1e-9, err_msg="three wishes with one spare joint can't all come true, but the hand is still right")
    along_hand = impl.two_tasks(J, V, J[:1], V[0] + 1.0)
    assert np.linalg.norm(along_hand - impl.least(J, V)) < 1e-3, "a second task that contradicts the first is dropped, without huge speeds"


def test_follow(impl):
    plan = circle_plan(fk_dh(ARM7_DH, Q_HOME), 0.12, LAP)
    seen = []

    def speeds(J, V, q):
        seen.append((V.shape, q.copy()))
        return np.linalg.pinv(J) @ V

    Q, worst = impl.follow(KinematicSim(ARM7_DH, Q_HOME), plan, 1.0, DT, speeds)
    assert Q.shape == (51, 7) and len(seen) == 50 and seen[0][0] == (6,)
    np.testing.assert_allclose(seen[3][1], Q[3])
    assert worst < 0.002, f"{1000 * worst:.1f} mm off the circle"
    start = Q_HOME + [0.05, 0, 0, 0, 0, 0, 0]
    Q, _ = impl.follow(KinematicSim(ARM7_DH, start), plan, 2.0, DT, speeds)
    assert np.linalg.norm(fk_dh(ARM7_DH, Q[-1])[:3, 3] - plan(2.0)[0][:3, 3]) < 0.002, "the pull brings a wrong start back to the plan"


@needs_mujoco
def test_ten_laps_in_mujoco(impl):
    plan = circle_plan(fk_dh(ARM7_DH, Q_HOME), 0.12, LAP)
    Q, worst = impl.follow(MujocoSim(ARM7_DH, Q_HOME), plan, 10 * LAP, DT, lambda J, V, q: impl.least(J, V))
    assert worst < 0.012, "the hand is on its circle"
    assert np.abs(Q[A_LAP] - Q[0]).max() > 0.15, "and still the arm stands differently after one lap"
    assert np.any(np.abs(Q) > ARM7_Q_MAX), "until a joint passes its stop"

    def home(J, V, q):
        return impl.with_wish(J, V, 2.0 * (Q_HOME - q))

    Q, worst = impl.follow(MujocoSim(ARM7_DH, Q_HOME), plan, 10 * LAP, DT, home)
    assert worst < 0.004 and np.all((Q > ARM7_Q_MIN) & (Q < ARM7_Q_MAX))
    assert np.abs(Q[-1] - Q[-1 - A_LAP]).max() < 1e-3, "with a home, every lap is like the one before"
