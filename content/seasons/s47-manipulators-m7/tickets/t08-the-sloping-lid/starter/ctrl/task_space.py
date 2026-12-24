"""Control in the gripper's own space: a virtual spring from the gripper to the target.

    F   = kp (p_goal - p) - kd v           the pull of the spring and the brake of the damper, in N
    tau = J^T F + g(q)                     the joint torques that make the gripper pull like that

J is the 3 x n position Jacobian (the top half of vel/geometric.py), and v = J qdot.
No inverse kinematics and no inverse of J anywhere.
"""
from dyn.terms import gravity
from kin.dh import fk_dh_frames
from rigid.mat import mat_vec, transpose
from vel.geometric import geometric_jacobian, origin


def spring_force(p, v, p_goal, kp, kd):
    """[Fx, Fy, Fz] in newtons."""
    return [kp * (goal - x) - kd * s for goal, x, s in zip(p_goal, p, v)]


def task_controller(arm, p_goal, kp, kd):
    """A controller that pulls the gripper of any arm (table, links) to p_goal."""

    def controller(t, q, qdot):
        frames = fk_dh_frames(arm[0], q)
        J = geometric_jacobian(frames)[:3]
        F = spring_force(origin(frames[-1]), mat_vec(J, qdot), p_goal, kp, kd)
        return [a + b for a, b in zip(mat_vec(transpose(J), F), gravity(arm, q))]

    return controller
