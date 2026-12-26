"""Lab 39 reference solution: a Kalman filter for a joint angle and its speed, and how to tell that it is honest."""

from __future__ import annotations

import numpy as np

from labs.manipulators.lab23_computed_torque.solution import computed_torque

ANGLE = np.array([[1.0, 0.0]])   # H of a sensor that measures the angle


def difference_speed(readings, dt: float) -> np.ndarray:
    """The naive speed: (reading - the one before) / dt. The first one is 0."""
    z = np.asarray(readings, dtype=float)
    return np.concatenate([np.zeros_like(z[:1]), np.diff(z, axis=0) / dt])


def low_pass(values, dt: float, tau: float) -> np.ndarray:
    """First-order smoothing: value += dt / (tau + dt) * (new - value), starting at the first value."""
    values = np.asarray(values, dtype=float)
    out = [values[0]]
    for new in values[1:]:
        out.append(out[-1] + dt / (tau + dt) * (new - out[-1]))
    return np.array(out)


def motion_model(dt: float, sigma_a: float):
    """(F, Q) for x = (angle, speed) when the acceleration is a new random number, with standard deviation
    sigma_a, in every step and constant during it: x' = F x + (dt^2 / 2, dt) a."""
    g = np.array([dt**2 / 2, dt])
    return np.array([[1.0, dt], [0.0, 1.0]]), sigma_a**2 * np.outer(g, g)


def predict(x, P, F, Q):
    """One step ahead, without a look: (F x, F P F^T + Q)."""
    return F @ x, F @ P @ F.T + Q


def correct(x, P, z, H, R):
    """Blend the prediction with a reading z = H x + noise of covariance R.

    x is (2,) or (2, n) for n joints with the same P; z is (m,) or (m, n).
    Returns (x, P, surprise), surprise = y^T S^-1 y with y = z - H x and S = H P H^T + R: a number, or (n,)."""
    y = z - H @ x
    S = H @ P @ H.T + R
    gain = np.linalg.solve(S, H @ P).T
    surprise = np.sum(y * np.linalg.solve(S, y), axis=0)
    return x + gain @ y, (np.eye(len(P)) - gain @ H) @ P, surprise


def track(readings, dt: float, sigma_a: float, sigma_z: float, gate: float = np.inf):
    """Follow one joint. Start at (first reading, 0) with standard deviations (sigma_z, 1 rad/s). For every
    later reading: predict, then correct, unless the surprise is above `gate`: then keep the prediction.

    Returns (X (N, 2), sd (N, 2) the filter's own standard deviations, surprise (N,), with 0 for the first)."""
    F, Q = motion_model(dt, sigma_a)
    R = np.array([[sigma_z**2]])
    x, P = np.array([readings[0], 0.0]), np.diag([sigma_z**2, 1.0])
    X, sd, surprises = [x], [np.sqrt(np.diag(P))], [0.0]
    for z in readings[1:]:
        x, P = predict(x, P, F, Q)
        new_x, new_P, surprise = correct(x, P, np.array([z]), ANGLE, R)
        if surprise <= gate:
            x, P = new_x, new_P
        X.append(x)
        sd.append(np.sqrt(np.diag(P)))
        surprises.append(float(surprise))
    return np.array(X), np.array(sd), np.array(surprises)


def choose_sigma_a(readings, dt: float, sigma_z: float, candidates) -> float:
    """The candidate whose mean surprise is nearest to 1 (compare |log(mean)|). An honest filter's surprise is
    1 on average for one sensor. Leave out the first 10 % of the readings, where it still finds its feet."""
    skip = len(readings) // 10

    def dishonest(sigma_a):
        return abs(np.log(np.mean(track(readings, dt, sigma_a, sigma_z)[2][skip:])))

    return min(candidates, key=dishonest)


def calm_controller(ref, Kp, Kd, mass_fn, bias_fn, sensor, dt: float, sigma_a: float, sigma_z: float):
    """controller(t, q, qd) -> tau for toolbox.run_mujoco_control: lab 23's computed_torque(q^, qd^, ref(t), Kp,
    Kd, mass_fn, bias_fn), fed with estimates.

    It may not use q and qd directly. sensor(q) gives noisy angles (n,), and q^, qd^ come from one filter for
    all joints, x (2, n), that starts like track. On the first call the estimate is the start itself."""
    F, Q = motion_model(dt, sigma_a)
    R = np.array([[sigma_z**2]])
    memory = {}

    def controller(t, q, qd):
        z = np.asarray(sensor(q), dtype=float)
        if not memory:
            memory["x"], memory["P"] = np.vstack([z, np.zeros_like(z)]), np.diag([sigma_z**2, 1.0])
        else:
            x, P = predict(memory["x"], memory["P"], F, Q)
            memory["x"], memory["P"], _ = correct(x, P, z[None], ANGLE, R)
        return computed_torque(*memory["x"], ref(t), Kp, Kd, mass_fn, bias_fn)

    return controller
