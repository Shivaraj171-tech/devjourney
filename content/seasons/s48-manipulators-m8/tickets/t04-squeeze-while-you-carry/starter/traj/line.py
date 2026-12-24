"""A straight line for the GRIPPER: interpolate the pose, then solve IK at every sample.

    position:     p(s) = p0 + s (p1 - p0)                     a straight line
    orientation:  R(s) = R0 rot(axis, s θ)                    one steady turn, where
                  (axis, θ) = axis-angle of R0ᵀ R1            the turn from start to goal

(The same path that slerp takes on quaternions, Module 1.) Each IK solve starts from the
previous sample's joints, so the arm stays on one branch.
"""
from ik.pose_newton import newton_pose, ur5e_pose
from rigid.axis_angle import rodrigues, to_axis_angle
from rigid.mat import matmul, transpose
from rigid.transform import make_T, rotation_of, translation_of
from traj.quintic import quintic_timing


def blend_rotation(R0, R1, s):
    """The orientation a fraction s of the way from R0 to R1, turning at a steady rate."""
    axis, angle = to_axis_angle(matmul(transpose(R0), R1))
    return matmul(R0, rodrigues(axis, s * angle))


def line_pose(T0, T1, s):
    """The gripper pose a fraction s along the straight line from T0 to T1."""
    p0, p1 = translation_of(T0), translation_of(T1)
    p = [a + s * (b - a) for a, b in zip(p0, p1)]
    return make_T(blend_rotation(rotation_of(T0), rotation_of(T1), s), p)


def line_joints(q_start, T1, samples=20):
    """(Q, worst): the UR7e's joints along the line from where it is to pose T1, quintic timing.

    worst is the biggest IK error left at any sample (rad or m).
    """
    T0 = ur5e_pose(q_start)
    q, Q, worst = list(q_start), [], 0.0
    for k in range(samples + 1):
        s = quintic_timing(k / samples, 1.0)[0]
        q, errors, _ = newton_pose(line_pose(T0, T1, s), q)
        worst = max(worst, max(errors[-1]))
        Q.append(q)
    return Q, worst
