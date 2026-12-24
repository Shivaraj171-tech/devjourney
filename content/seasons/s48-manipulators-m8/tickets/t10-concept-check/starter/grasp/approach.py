"""From a box on the table to a gripper pose: straight down, and turned the shorter way.

The gripper points down: its z axis along -z of the world. Start from Rx(180°) and turn it about
the world's vertical by the yaw: R = Rz(yaw) Rx(180°). The fingers close along its y axis.

A cube looks the same after every quarter turn, so box_yaw + k 90° are all good grasps. Take
the one that asks the wrist for the smallest turn from where it is now.
"""
import math

from ik.two_link_ik import wrap
from rigid.mat import matmul
from rigid.rotations import rot_x, rot_z
from rigid.transform import make_T


def grasp_yaw(box_yaw, wrist_yaw):
    """The gripper yaw that fits the cube and is closest to wrist_yaw. May lie outside +-180°."""
    turns = [wrap(box_yaw + k * math.pi / 2 - wrist_yaw) for k in range(4)]
    return wrist_yaw + min(turns, key=abs)


def tool_pose(p, yaw):
    """The 4x4 pose of a gripper at p that points straight down, turned by yaw."""
    return make_T(matmul(rot_z(yaw), rot_x(math.pi)), p)
