"""Lab 40 reference solution: feel a touch without a force sensor, and keep the speed that the distance allows."""

from __future__ import annotations

import numpy as np

from labs.manipulators.lab21_pd_control.solution import run_mujoco_control


class TouchObserver:
    """The momentum observer. update(q, qd, tau) once every dt returns r (n,), its estimate of the torques that
    somebody else puts on the joints. tau is what the motors gave during the step that just ended."""

    def __init__(self, mass_fn, bias_fn, gain: float, dt: float):
        self.mass_fn, self.bias_fn, self.gain, self.dt = mass_fn, bias_fn, gain, dt
        self.start = self.total = self.r = self.M = None

    def update(self, q, qd, tau) -> np.ndarray:
        M = self.mass_fn(q)
        p = M @ qd
        if self.start is None:
            self.start, self.total, self.r = p, np.zeros(len(p)), np.zeros(len(p))
        else:
            M_dot = (M - self.M) / self.dt
            self.total = self.total + self.dt * (tau + M_dot @ qd - self.bias_fn(q, qd) + self.r)
            self.r = self.gain * (p - self.total - self.start)
        self.M = M
        return self.r


def push_at_hand(J, r) -> np.ndarray:
    """[force; moment] at the hand that would explain the joint torques r = J^T F (least squares)."""
    return np.linalg.lstsq(np.asarray(J).T, r, rcond=None)[0]


def guarded_run(model, controller, watch, q0, duration: float, limits, in_a_row: int = 3, brake: float = 10.0,
                before_step=None) -> dict:
    """Move under controller(t, q, qd) until a touch, then only float and slow down:
    tau = watch.bias_fn(q, qd) - brake * watch.mass_fn(q) @ qd, so every speed dies like exp(-brake t).
    A touch is |r| > limits on any joint, in_a_row steps after each other.

    Uses toolbox.run_mujoco_control, which calls the controller once each time step with the state now.
    Returns {"touch": time or None, "r": (N, n), "t", "Q", "Qd", "Tau" as from run_mujoco_control}."""
    seen = {"touch": None, "count": 0, "tau": np.zeros(len(q0)), "r": []}

    def guarded(t, q, qd):
        r = watch.update(q, qd, seen["tau"])
        seen["r"].append(r)
        seen["count"] = seen["count"] + 1 if np.any(np.abs(r) > limits) else 0
        if seen["touch"] is None and seen["count"] >= in_a_row:
            seen["touch"] = t
        if seen["touch"] is None:
            seen["tau"] = np.asarray(controller(t, q, qd), dtype=float)
        else:
            seen["tau"] = watch.bias_fn(q, qd) - brake * watch.mass_fn(q) @ qd
        return seen["tau"]

    t, Q, Qd, Tau = run_mujoco_control(model, guarded, q0, duration, before_step=before_step)
    return {"touch": seen["touch"], "r": np.array(seen["r"]), "t": t, "Q": Q, "Qd": Qd, "Tau": Tau}


def needed_gap(speed: float, person: float = 1.6, react: float = 0.1, brakes: float = 3.0, extra: float = 0.2) -> float:
    """How far away a person must be when the hand moves at `speed`, so that it stands still before they meet:
    the person's way and the arm's way while it reacts and brakes, and `extra`."""
    return person * (react + speed / brakes) + speed * react + speed**2 / (2 * brakes) + extra


def allowed_speed(gap: float, top: float, person: float = 1.6, react: float = 0.1, brakes: float = 3.0,
                  extra: float = 0.2) -> float:
    """The other way round: the highest speed, from 0 to top, whose needed_gap is at most `gap`."""
    a, b, c = 1 / (2 * brakes), person / brakes + react, person * react + extra - gap
    if c >= 0:
        return 0.0
    return float(min(top, (-b + np.sqrt(b**2 - 4 * a * c)) / (2 * a)))


def mass_felt(J, M, direction) -> float:
    """What the arm weighs for something that is hit by the hand: 1 / (u^T Jv M^-1 Jv^T u) for the direction u
    of the motion (any length). Jv is the upper half of J."""
    u = np.asarray(direction, dtype=float)
    u = u / np.linalg.norm(u)
    Jv = np.asarray(J)[:3]
    return float(1 / (u @ Jv @ np.linalg.solve(M, Jv.T @ u)))


def touch_speed(force: float, spring: float, arm: float, body: float | None = None) -> float:
    """The highest speed at which a bump stays below `force`: F / sqrt(k m). The mass that counts is `arm` alone if
    the body part is clamped (body None), else 1 / (1 / arm + 1 / body)."""
    m = arm if body is None else 1 / (1 / arm + 1 / body)
    return float(force / np.sqrt(spring * m))
