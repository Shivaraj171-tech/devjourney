"""Torques that come from moving at all: C(q, qdot) qdot for the upright two-link arm.

M(q) changes while the elbow bends, and that shows up as extra torques. With
h = -m2 l1 lc2 sin(q2), half the rate at which M11 changes with q2, the Christoffel symbols give

    C = [[ h qd2,  h (qd1 + qd2) ],
         [ -h qd1, 0             ]]

This C has a property later code relies on: Mdot - 2C is skew-symmetric (0 on the diagonal,
opposite signs across it), which says these torques never add or remove energy.
"""
import math

from dyn.bodies import LC2, M2
from rigid.mat import mat_vec
from vel.two_link import L1


def coriolis_matrix(q, qdot):
    """C(q, qdot), 2x2, from the Christoffel symbols."""
    h = -M2 * L1 * LC2 * math.sin(q[1])
    return [[h * qdot[1], h * (qdot[0] + qdot[1])],
            [-h * qdot[0], 0.0]]


def velocity_torques(q, qdot):
    """C(q, qdot) qdot: the torque the motors add because the arm is moving, in N m."""
    return mat_vec(coriolis_matrix(q, qdot), qdot)
