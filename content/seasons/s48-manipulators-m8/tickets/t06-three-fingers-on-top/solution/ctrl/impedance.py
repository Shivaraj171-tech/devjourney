"""Impedance control: stiff along a surface, soft into it.

The gripper acts like a spring with a different stiffness in each direction. Along the surface it
is stiff, to stay on its line. Into the surface it is soft, and the push is set by how far behind
the surface we aim. The two stiffnesses belong to the SURFACE's axes, so turn into those axes,
apply them, and turn back:

    F = R K R^T (p_goal - p) - D v          R: columns = along the surface, out of the surface
"""
import math

from ctrl.loop import tip_jacobian
from dyn.gravity import gravity_torques
from ik.upright import upright_tip
from rigid.mat import mat_vec, matmul, transpose


def surface_axes(angle):
    """2x2 in the (x, z) plane for a surface tilted by angle: column 1 along it, column 2 out of it."""
    c, s = math.cos(angle), math.sin(angle)
    return [[c, -s], [s, c]]


def stiffness(angle, k_along, k_into):
    """The 2x2 stiffness matrix in base axes, in N/m."""
    R = surface_axes(angle)
    return matmul(matmul(R, [[k_along, 0.0], [0.0, k_into]]), transpose(R))


def impedance_controller(goal_at, angle, k_along, k_into, d):
    """goal_at(t) -> [x, z]. d: damping in N s/m, the same in every direction."""
    K = stiffness(angle, k_along, k_into)

    def controller(t, q, qdot):
        x, _, z = upright_tip(q)
        J = tip_jacobian(q)
        gx, gz = goal_at(t)
        F = [pull - d * v for pull, v in zip(mat_vec(K, [gx - x, gz - z]), mat_vec(J, qdot))]
        return [a + b for a, b in zip(mat_vec(transpose(J), F), gravity_torques(q))]

    return controller
