"""Lab 39: a Kalman filter for a joint angle and its speed, and how to tell that it is honest.

Toolbox: computed_torque (lab 23). The state is x = (angle, speed) with covariance P (2, 2). For n joints
that share P, x is (2, n).
"""

from __future__ import annotations

import numpy as np

from labs.manipulators.toolbox import computed_torque  # noqa: F401
ANGLE = np.array([[1.0, 0.0]])   # H of a sensor that measures the angle


def difference_speed(readings, dt: float) -> np.ndarray:
    """The naive speed: (reading - the one before) / dt. The first one is 0."""
    # TODO: README step 1
    raise NotImplementedError("difference speed")


def low_pass(values, dt: float, tau: float) -> np.ndarray:
    """First-order smoothing: value += dt / (tau + dt) * (new - value), starting at the first value."""
    # TODO: README step 1
    raise NotImplementedError("low pass")


def motion_model(dt: float, sigma_a: float):
    """(F, Q) for x = (angle, speed) when the acceleration is a new random number, with standard deviation
    sigma_a, in every step and constant during it: x' = F x + (dt^2 / 2, dt) a."""
    # TODO: README step 2
    raise NotImplementedError("motion model")


def predict(x, P, F, Q):
    """One step ahead, without a look: (F x, F P F^T + Q)."""
    # TODO: README step 3
    raise NotImplementedError("predict")


def correct(x, P, z, H, R):
    """Blend the prediction with a reading z = H x + noise of covariance R.

    x is (2,) or (2, n) for n joints with the same P; z is (m,) or (m, n).
    Returns (x, P, surprise), surprise = y^T S^-1 y with y = z - H x and S = H P H^T + R: a number, or (n,)."""
    # TODO: README step 4
    raise NotImplementedError("correct")


def track(readings, dt: float, sigma_a: float, sigma_z: float, gate: float = np.inf):
    """Follow one joint. Start at (first reading, 0) with standard deviations (sigma_z, 1 rad/s). For every
    later reading: predict, then correct, unless the surprise is above `gate`: then keep the prediction.

    Returns (X (N, 2), sd (N, 2) the filter's own standard deviations, surprise (N,), with 0 for the first)."""
    # TODO: README step 5
    raise NotImplementedError("track")


def choose_sigma_a(readings, dt: float, sigma_z: float, candidates) -> float:
    """The candidate whose mean surprise is nearest to 1 (compare |log(mean)|). An honest filter's surprise is
    1 on average for one sensor. Leave out the first 10 % of the readings, where it still finds its feet."""
    # TODO: README step 6
    raise NotImplementedError("choose sigma a")


def calm_controller(ref, Kp, Kd, mass_fn, bias_fn, sensor, dt: float, sigma_a: float, sigma_z: float):
    """controller(t, q, qd) -> tau for toolbox.run_mujoco_control: lab 23's computed_torque(q^, qd^, ref(t), Kp,
    Kd, mass_fn, bias_fn), fed with estimates.

    It may not use q and qd directly. sensor(q) gives noisy angles (n,), and q^, qd^ come from one filter for
    all joints, x (2, n), that starts like track. On the first call the estimate is the start itself."""
    # TODO: README step 7
    raise NotImplementedError("calm controller")
