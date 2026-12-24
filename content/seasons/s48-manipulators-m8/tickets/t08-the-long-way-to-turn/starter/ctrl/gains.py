"""A joint on a virtual spring and damper: PD control, and how to choose its two gains.

    tau = kp (q_goal - q) - kd qdot

A joint with inertia J then behaves like a mass on a spring:

    J qddot + kd qdot + kp (q - q_goal) = 0

Compared with the standard form qddot + 2 zeta wn qdot + wn^2 (q - q_goal) = 0: wn (rad/s) says
how fast the joint answers, zeta how well it is damped (below 1 it overshoots, at 1 it doesn't).
"""
import math


def pd_torque(q, qdot, q_goal, kp, kd):
    """The spring pulls towards the goal, the damper brakes."""
    return kp * (q_goal - q) - kd * qdot


def pd_gains(J, wn, zeta):
    """(kp, kd) that give a joint of inertia J the frequency wn and the damping ratio zeta."""
    return J * wn ** 2, 2 * zeta * wn * J


def overshoot(zeta):
    """How far past the goal a step goes, as a share of the step (0 when zeta >= 1)."""
    if zeta >= 1:
        return 0.0
    return math.exp(-zeta * math.pi / math.sqrt(1 - zeta ** 2))
