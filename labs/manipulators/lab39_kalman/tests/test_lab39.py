import numpy as np
import pytest

from labs.manipulators.toolbox import computed_torque, quintic_reference, run_mujoco_control
from labs.manipulators.toolbox.sim import MujocoDynamics, mujoco_available

needs_mujoco = pytest.mark.skipif(not mujoco_available(), reason="optional: needs mujoco")
DT, NOISE = 0.002, 5e-4


def rms(e):
    return float(np.sqrt(np.mean(np.square(e))))


@pytest.fixture(scope="module")
def move():
    """(true angles, true speeds, noisy readings) of a joint that turns 1.7 rad in 2 s and rests for 1 s."""
    ref = quintic_reference([0.0], [1.7], 2.0)
    truth = np.array([[ref(t)[0][0], ref(t)[1][0]] for t in np.arange(0, 3, DT)])
    return truth[:, 0], truth[:, 1], truth[:, 0] + NOISE * np.random.default_rng(0).standard_normal(len(truth))


def test_naive_speeds(impl):
    np.testing.assert_allclose(impl.difference_speed([1.0, 1.5, 1.4], 0.1), [0, 5, -1])
    np.testing.assert_allclose(impl.difference_speed(np.array([[0.0, 1], [1, 1]]), 0.5), [[0, 0], [2, 0]], err_msg="also for several joints")
    np.testing.assert_allclose(impl.low_pass([0.0, 1, 1], 0.1, 0.1), [0, 0.5, 0.75])


def test_motion_model(impl):
    F, Q = impl.motion_model(0.1, 2.0)
    np.testing.assert_allclose(F @ [1.0, 3.0], [1.3, 3.0])
    np.testing.assert_allclose(Q, [[1e-4, 2e-3], [2e-3, 4e-2]], err_msg="4 g g^T with g = (0.005, 0.1)")


def test_predict_and_correct_by_hand(impl):
    F, Q = np.array([[1.0, 1.0], [0.0, 1.0]]), np.diag([0.0, 1.0])
    x, P = impl.predict(np.array([0.0, 2.0]), np.eye(2), F, Q)
    np.testing.assert_allclose(x, [2, 2])
    np.testing.assert_allclose(P, [[2, 1], [1, 2]], err_msg="without a look the doubt grows")
    x, P, surprise = impl.correct(x, P, np.array([5.0]), np.array([[1.0, 0.0]]), np.array([[1.0]]))
    np.testing.assert_allclose(x, [4, 3], err_msg="the angle takes 2/3 of the difference 3, and the speed learns from it too")
    np.testing.assert_allclose(P, [[2 / 3, 1 / 3], [1 / 3, 5 / 3]])
    assert surprise == pytest.approx(3.0), "3^2 / (2 + 1)"


def test_correct_with_two_sensors_and_many_joints(impl, rng):
    A = rng.standard_normal((2, 2))
    P, H, R = A @ A.T + np.eye(2), np.eye(2), np.diag([0.5, 2.0])
    x, z = rng.standard_normal((2, 6)), rng.standard_normal((2, 6))
    X, after, surprise = impl.correct(x, P, z, H, R)
    assert X.shape == (2, 6) and np.shape(surprise) == (6,), "one surprise for each joint"
    np.testing.assert_allclose(np.linalg.inv(after), np.linalg.inv(P) + np.linalg.inv(R), err_msg="information adds up")
    one = impl.correct(x[:, 2], P, z[:, 2], H, R)
    np.testing.assert_allclose(X[:, 2], one[0])
    assert surprise[2] == pytest.approx(one[2])


def test_track_beats_the_low_pass(impl, move):
    angle, speed, z = move
    X, sd, surprise = impl.track(z, DT, 10.0, NOISE)
    assert X.shape == sd.shape == (len(z), 2) and surprise.shape == (len(z),) and surprise[0] == 0
    np.testing.assert_allclose(X[0], [z[0], 0])
    np.testing.assert_allclose(sd[0], [NOISE, 1.0])
    error, half = rms((X[:, 1] - speed)[300:]), rms((X[:, 0] - angle)[300:])
    raw = impl.difference_speed(z, DT)
    smooth = min(rms((impl.low_pass(raw, DT, tau) - speed)[300:]) for tau in (0.005, 0.01, 0.02, 0.03, 0.05))
    assert error < 0.1 * rms((raw - speed)[300:]) and error < 0.8 * smooth, f"{error:.3f} rad/s, the best low-pass has {smooth:.3f}"
    assert half < 0.6 * NOISE, "the angle gets better than the sensor"


def test_the_gate_keeps_wild_readings_out(impl, move):
    _, speed, z = move
    wild = z.copy()
    wild[[400, 700, 701, 1100]] += [0.05, -0.05, -0.05, 0.05]
    open_, _, _ = impl.track(wild, DT, 10.0, NOISE)
    closed, _, surprise = impl.track(wild, DT, 10.0, NOISE, gate=16.0)
    assert np.abs(open_[300:, 1] - speed[300:]).max() > 0.5
    assert np.abs(closed[300:, 1] - speed[300:]).max() < 0.15, "a reading above the gate is not used, only the prediction"
    assert np.all(surprise[[400, 700, 701, 1100]] > 1000), "but its surprise is reported"


def test_an_honest_filter(impl, move):
    _, speed, z = move
    best = impl.choose_sigma_a(z, DT, NOISE, [0.1, 1.0, 10.0, 100.0])
    assert best == 10.0
    X, sd, surprise = impl.track(z, DT, best, NOISE)
    assert np.mean(surprise[150:]) == pytest.approx(1, abs=0.25)
    assert np.mean(np.abs(X[150:, 1] - speed[150:]) < 2 * sd[150:, 1]) > 0.93, "its own doubt fits its real error"
    X, sd, _ = impl.track(z, DT, 0.1, NOISE)
    assert np.mean(np.abs(X[150:, 1] - speed[150:]) < 2 * sd[150:, 1]) < 0.5, "a filter too sure of its model is wrong and doesn't know it"


@needs_mujoco
def test_calm_motors(impl):
    from labs.manipulators.toolbox.near import Q_FROM, Q_TO, arm_model
    model = arm_model(timestep=DT)
    dyn, ref = MujocoDynamics(model), quintic_reference(Q_FROM, Q_TO, 1.5)
    results = {}
    for name in ("differences", "filter"):
        noise, last = np.random.default_rng(0), {}

        def sensor(q):
            return q + NOISE * noise.standard_normal(6)

        def naive(t, q, qd):
            z = sensor(q)
            speed, last["z"] = (z - last.get("z", z)) / DT, z
            return computed_torque(z, speed, ref(t), 400.0, 40.0, dyn.mass, dyn.bias)

        calm = impl.calm_controller(ref, 400.0, 40.0, dyn.mass, dyn.bias, sensor, DT, 10.0, NOISE)
        _, Q, _, Tau = run_mujoco_control(model, naive if name == "differences" else calm, Q_FROM, 2.0)
        assert np.abs(Q[-1] - Q_TO).max() < 0.004, name
        results[name] = rms(np.diff(Tau[:, 1]))
    assert results["filter"] < 0.1 * results["differences"], f"shoulder torque jumps per step, in Nm: {results}"
