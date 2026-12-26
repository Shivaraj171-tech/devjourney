"""Lab 40: feel a touch without a force sensor, and keep the speed that the distance allows.

mass_fn(q) gives M(q) and bias_fn(q, qd) gives C(q, qd) qd + g(q), as in lab 23. J is [Jv; Jw].
"""

from __future__ import annotations

import numpy as np

from labs.manipulators.toolbox import run_mujoco_control  # noqa: F401


class TouchObserver:
    """The momentum observer. update(q, qd, tau) once every dt returns r (n,), its estimate of the torques that
    somebody else puts on the joints. tau is what the motors gave during the step that just ended."""

    def __init__(self, mass_fn, bias_fn, gain: float, dt: float):
        self.mass_fn, self.bias_fn, self.gain, self.dt = mass_fn, bias_fn, gain, dt
        self.start = self.total = self.r = self.M = None

    def update(self, q, qd, tau) -> np.ndarray:
        # TODO: README steps 1 and 2
        raise NotImplementedError("update")


def push_at_hand(J, r) -> np.ndarray:
    """[force; moment] at the hand that would explain the joint torques r = J^T F (least squares)."""
    # TODO: README step 3
    raise NotImplementedError("push at hand")


def guarded_run(model, controller, watch, q0, duration: float, limits, in_a_row: int = 3, brake: float = 10.0,
                before_step=None) -> dict:
    """Move under controller(t, q, qd) until a touch, then only float and slow down:
    tau = watch.bias_fn(q, qd) - brake * watch.mass_fn(q) @ qd, so every speed dies like exp(-brake t).
    A touch is |r| > limits on any joint, in_a_row steps after each other.

    Uses toolbox.run_mujoco_control, which calls the controller once each time step with the state now.
    Returns {"touch": time or None, "r": (N, n), "t", "Q", "Qd", "Tau" as from run_mujoco_control}."""
    # TODO: README step 4
    raise NotImplementedError("guarded run")


def needed_gap(speed: float, person: float = 1.6, react: float = 0.1, brakes: float = 3.0, extra: float = 0.2) -> float:
    """How far away a person must be when the hand moves at `speed`, so that it stands still before they meet:
    the person's way and the arm's way while it reacts and brakes, and `extra`."""
    # TODO: README step 5
    raise NotImplementedError("needed gap")


def allowed_speed(gap: float, top: float, person: float = 1.6, react: float = 0.1, brakes: float = 3.0,
                  extra: float = 0.2) -> float:
    """The other way round: the highest speed, from 0 to top, whose needed_gap is at most `gap`."""
    # TODO: README step 5
    raise NotImplementedError("allowed speed")


def mass_felt(J, M, direction) -> float:
    """What the arm weighs for something that is hit by the hand: 1 / (u^T Jv M^-1 Jv^T u) for the direction u
    of the motion (any length). Jv is the upper half of J."""
    # TODO: README step 6
    raise NotImplementedError("mass felt")


def touch_speed(force: float, spring: float, arm: float, body: float | None = None) -> float:
    """The highest speed at which a bump stays below `force`: F / sqrt(k m). The mass that counts is `arm` alone if
    the body part is clamped (body None), else 1 / (1 / arm + 1 / body)."""
    # TODO: README step 7
    raise NotImplementedError("touch speed")
