"""An energy that can only go down: how we know that PD + gravity compensation settles.

    V = kinetic energy of the arm + energy stored in the virtual springs

The motors cancel gravity, so only the dampers change V, and they take energy out:

    dV/dt = - sum of kd qdot^2

A monitor watches V on the real arm. If it ever climbs, something is pushing that shouldn't.
"""
from dyn.mass2 import kinetic_energy


def stored_energy(q, qdot, q_goal, kp):
    """V in joules: 0 only at rest on the goal."""
    springs = sum(0.5 * k * (goal - x) ** 2 for k, goal, x in zip(kp, q_goal, q))
    return kinetic_energy(q, qdot) + springs


def damper_power(qdot, kd):
    """dV/dt in watts, never above 0."""
    return -sum(d * v ** 2 for d, v in zip(kd, qdot))


def first_climb(log, q_goal, kp, slack=0.01):
    """The first time in log = [(t, q, qdot, tau)] at which V is above its lowest value so far."""
    lowest = float("inf")
    for t, q, qdot, _ in log:
        V = stored_energy(q, qdot, q_goal, kp)
        if V > lowest + slack:
            return t
        lowest = min(lowest, V)
    return None
