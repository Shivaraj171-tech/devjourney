"""The control loop: read the joints, ask the controller for torques, let the arm move, repeat.

The torque is held for one tick, as a digital controller does. `limits` caps what each motor
gives. `push(t, q, qdot)` is an outside force on the gripper: the weight of a box, a hand, a wall.
"""
import math

from dyn import simulate
from dyn.forward import acceleration
from rigid.mat import mat_vec, transpose
from vel.two_link import L1, L2


def clip(x, limit):
    return max(-limit, min(limit, x))


def tip_jacobian(q):
    """The upright two-link arm: [vx, vz] of the gripper = J qdot."""
    s1, c1 = math.sin(q[0]), math.cos(q[0])
    s12, c12 = math.sin(q[0] + q[1]), math.cos(q[0] + q[1])
    return [[-L1 * s1 - L2 * s12, -L2 * s12], [L1 * c1 + L2 * c12, L2 * c12]]


def run(controller, q0, seconds, dt=0.002, limits=None, push=None):
    """The upright two-link arm under control, from rest. [(t, q, qdot, tau)], one per tick."""
    q, qdot, out = list(q0), [0.0, 0.0], []
    for k in range(round(seconds / dt) + 1):
        t = k * dt
        tau = controller(t, q, qdot)
        if limits:
            tau = [clip(x, lim) for x, lim in zip(tau, limits)]
        out.append((t, q, qdot, tau))
        total = tau
        if push:
            total = [a + b for a, b in zip(tau, mat_vec(transpose(tip_jacobian(q)), push(t, q, qdot)))]
        q, qdot = simulate.step(q, qdot, total, dt)
    return out


def run_arm(arm, controller, q0, seconds, dt=0.004, limits=None):
    """The same loop for any arm (table, links) from dyn/bodies.py."""
    q, qdot, out = list(q0), [0.0] * len(q0), []
    for k in range(round(seconds / dt) + 1):
        tau = controller(k * dt, q, qdot)
        if limits:
            tau = [clip(x, lim) for x, lim in zip(tau, limits)]
        out.append((k * dt, q, qdot, tau))
        a = acceleration(arm, q, qdot, tau)
        qdot = [v + dt * x for v, x in zip(qdot, a)]
        q = [x + dt * v for x, v in zip(q, qdot)]
    return out
