"""Computed-torque control: use the whole model, so that every joint follows its plan.

First decide which ACCELERATION we want, the planned one plus a correction for the error:

    a = qddot_plan + kd (qdot_plan - qdot) + kp (q_plan - q)

then let inverse dynamics turn it into torques: tau = M(q) a + C(q, qdot) qdot + g(q).
If the model is right, the arm does exactly a, and the error obeys e'' + kd e' + kp e = 0 for
every joint, in every pose. So kp = wn^2 and kd = 2 wn, with no inertia in them.
"""
from dyn.inverse2 import torques
from traj.quintic import quintic_timing


def plan(q0, q1, T):
    """The quintic move from Module 5 as t -> (q, qdot, qddot). After T it stays at q1."""
    D = [b - a for a, b in zip(q0, q1)]

    def at(t):
        s, sd, sdd = quintic_timing(t, T)
        return [a + s * d for a, d in zip(q0, D)], [sd * d for d in D], [sdd * d for d in D]

    return at


def computed_torque_controller(at, wn):
    """A controller that follows the plan `at` with critically damped errors of frequency wn."""
    kp, kd = wn ** 2, 2 * wn

    def controller(t, q, qdot):
        q_plan, qdot_plan, qddot_plan = at(t)
        correction = [kp * (qp - x) + kd * (vp - v) for qp, x, vp, v in zip(q_plan, q, qdot_plan, qdot)]
        wanted = [a + c for a, c in zip(qddot_plan, correction)]
        return torques(q, qdot, wanted)

    return controller
