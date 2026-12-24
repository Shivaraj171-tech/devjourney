"""The mass matrix M(q) of the upright two-link arm, from kinetic energy.

Every link contributes 1/2 m |v|^2 + 1/2 I w^2, with v the velocity of its centre of mass and w
its turning speed. Both are Jacobians times qdot, so the total is 1/2 qdot^T M(q) qdot with

    M = sum over the links of   m Jv^T Jv + I Jw^T Jw
"""
import math

from dyn.bodies import I1, I2, LC1, LC2, M1, M2
from rigid.mat import mat_vec, matmul, transpose
from vel.two_link import L1


def com_jacobians(q):
    """[(Jv, Jw)] per link: Jv (2x2) maps qdot to the centre of mass's (vx, vz), Jw (1x2) to w."""
    s1, c1 = math.sin(q[0]), math.cos(q[0])
    s12, c12 = math.sin(q[0] + q[1]), math.cos(q[0] + q[1])
    Jv1 = [[-LC1 * s1, 0.0], [LC1 * c1, 0.0]]
    Jv2 = [[-L1 * s1 - LC2 * s12, -LC2 * s12], [L1 * c1 + LC2 * c12, LC2 * c12]]
    Jw1 = [[1.0, 0.0]]
    Jw2 = [[1.0, 1.0]]
    return [(Jv1, Jw1), (Jv2, Jw2)]


def mass_matrix(q):
    """M(q), 2x2, in kg m^2."""
    M = [[0.0, 0.0], [0.0, 0.0]]
    for (Jv, Jw), m, inertia in zip(com_jacobians(q), (M1, M2), (I1, I2)):
        moving, turning = matmul(transpose(Jv), Jv), matmul(transpose(Jw), Jw)
        for i in range(2):
            for j in range(2):
                M[i][j] += m * moving[i][j] + inertia * turning[i][j]
    return M


def kinetic_energy(q, qdot):
    """1/2 qdot^T M(q) qdot, in joules."""
    return 0.5 * sum(a * b for a, b in zip(qdot, mat_vec(mass_matrix(q), qdot)))
