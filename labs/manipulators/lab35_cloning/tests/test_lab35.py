import functools

import numpy as np
import pytest

from labs.manipulators.toolbox.robots import UR5E_DH
from labs.manipulators.toolbox.sim import KinematicSim, MujocoSim, mujoco_available
from labs.manipulators.toolbox.teach import DT, HEIGHT, POST, STEPS, arm_at, new_job, record, succeeded, teacher

needs_mujoco = pytest.mark.skipif(not mujoco_available(), reason="optional: needs mujoco")


def small_net(rng):
    return [(rng.standard_normal((4, 5)), rng.standard_normal(5)), (rng.standard_normal((5, 3)), rng.standard_normal(3)),
            (rng.standard_normal((3, 2)), rng.standard_normal(2))]


def rms(e):
    return float(np.sqrt(np.mean(np.sum(np.asarray(e) ** 2, axis=1))))


@pytest.fixture(scope="module")
def trained(impl):
    """trained() -> (policy, recordings kept for the test), trained once on 40 recordings."""
    @functools.cache
    def once():
        learn, test = impl.split_recordings(record(np.random.default_rng(0), 50))
        return impl.train(*impl.stack(learn), np.random.default_rng(1)), test
    return once


def test_stack_and_split(impl):
    runs = [{"seen": np.full((3, 4), i), "did": np.full((3, 2), 10 * i)} for i in range(7)]
    X, Y = impl.stack(runs[:2])
    assert X.shape == (6, 4) and Y.shape == (6, 2)
    np.testing.assert_allclose(Y[:, 0], [0, 0, 0, 10, 10, 10], err_msg="keep the order: moment i of X belongs to moment i of Y")
    learn, test = impl.split_recordings(runs, 3)
    assert [int(r["seen"][0, 0]) for r in test] == [0, 3, 6], "whole recordings 0, 3, 6 are for the test"
    assert [int(r["seen"][0, 0]) for r in learn] == [1, 2, 4, 5]


def test_scaler(impl):
    mean, spread = impl.scaler(np.array([[1.0, 5.0], [3.0, 5.0]]))
    np.testing.assert_allclose(mean, [2, 5])
    np.testing.assert_allclose(spread, [1, 1], err_msg="the second column never changes, so its spread is 1, not 0")


def test_forward(impl):
    net = [(np.array([[1.0, -1.0]]), np.array([0.5, 0.0])), (np.array([[2.0], [1.0]]), np.array([3.0]))]
    out = impl.forward(net, np.array([[0.5], [0.0]]))
    assert len(out) == 3, "the input and one output per layer"
    np.testing.assert_allclose(out[1], np.tanh([[1.0, -0.5], [0.5, 0.0]]))
    np.testing.assert_allclose(out[2], [[2 * np.tanh(1) - np.tanh(0.5) + 3], [2 * np.tanh(0.5) + 3]],
                               err_msg="no tanh in the last layer, or the answer can never leave -1..1")


def test_gradient_against_differences(impl, rng):
    net, X, Y = small_net(rng), rng.standard_normal((6, 4)), rng.standard_normal((6, 2))
    loss, grads = impl.loss_and_gradient(net, X, Y)
    assert loss == pytest.approx(np.mean((impl.forward(net, X)[-1] - Y) ** 2)), "the mean over all numbers, rows and columns"
    for i, layer in enumerate(net):
        for j, array in enumerate(layer):
            assert grads[i][j].shape == array.shape
            for at in np.ndindex(array.shape):
                keep, side = array[at], []
                for h in (1e-6, -1e-6):
                    array[at] = keep + h
                    side.append(np.mean((impl.forward(net, X)[-1] - Y) ** 2))
                array[at] = keep
                assert grads[i][j][at] == pytest.approx((side[0] - side[1]) / 2e-6, abs=1e-7), f"layer {i}, {'Wb'[j]}{at}"


def test_adam_step(impl):
    value, m, v = impl.adam_step(np.array([1.0, 1.0]), np.array([4.0, -0.01]), np.zeros(2), np.zeros(2), 1, 0.1)
    np.testing.assert_allclose(value, [0.9, 1.1], atol=1e-6, err_msg="the first step has size `rate` whatever the size of the gradient")
    np.testing.assert_allclose(m, [0.4, -0.001])
    np.testing.assert_allclose(v, [0.016, 1e-7])
    x, m, v = np.array([5.0]), np.zeros(1), np.zeros(1)
    for k in range(1, 401):
        x, m, v = impl.adam_step(x, 2 * (x - 3), m, v, k, 0.05)
    assert x[0] == pytest.approx(3, abs=0.01), "400 steps down the parabola (x - 3)^2"


def test_the_copy_on_new_recordings(impl, trained):
    policy, test = trained()
    X, Y = impl.stack(test)
    error = rms(policy(X) - Y)
    assert error < 0.03, f"{1000 * error:.0f} mm/s off on recordings it hasn't seen (we got 14)"
    line = np.linalg.lstsq(np.c_[X, np.ones(len(X))], Y, rcond=None)[0]
    assert error < 0.5 * rms(np.c_[X, np.ones(len(X))] @ line - Y), "much better than the best straight line"
    assert policy(X[0]).shape == (2,), "one view (4,) gives one action (2,)"


def test_drive_arm_follows_the_teacher(impl):
    hand, box = new_job(np.random.default_rng(3))
    sim = KinematicSim(UR5E_DH, arm_at(hand))
    R0 = sim.ee_pose()[:3, :3]
    way = impl.drive_arm(sim, teacher, box, STEPS, DT)
    assert way.shape == (STEPS + 1, 2) and succeeded(way, box)
    T = sim.ee_pose()
    assert abs(T[2, 3] - HEIGHT) < 1e-3 and np.abs(T[:3, :3] - R0).max() < 1e-2, "same height and same orientation all the way"


@needs_mujoco
def test_the_copy_drives_the_mujoco_arm(impl, trained):
    policy, _ = trained()
    rng, wins = np.random.default_rng(11), 0
    for _ in range(10):
        hand, box = new_job(rng)
        way = impl.drive_arm(MujocoSim(UR5E_DH, arm_at(hand)), policy, box, STEPS, DT)
        wins += succeeded(way, box)
    assert wins >= 8, f"{wins} of 10 jobs done past the post at {POST} (we got 10)"
