"""Lab 33: read a URDF, walk its tree, and turn it into the kinematics of Module 2.

Toolbox: rot_x, rot_y, rot_z (lab 01), exp_so3 (lab 03), make_transform (lab 05). The file is UR5E_URDF in
toolbox/urdf.py.
"""

from __future__ import annotations

import xml.etree.ElementTree as ET  # noqa: F401

import numpy as np

from labs.manipulators.toolbox import exp_so3, make_transform, rot_x, rot_y, rot_z  # noqa: F401


def numbers(text: str) -> np.ndarray:
    return np.array([float(v) for v in text.split()])


def rpy_matrix(rpy) -> np.ndarray:
    """URDF's roll, pitch, yaw about the parent's fixed x, y, z axes: R = Rz(yaw) Ry(pitch) Rx(roll)."""
    # TODO: README step 1
    raise NotImplementedError("rpy matrix")


def parse_joints(xml: str) -> dict:
    """name -> {"type", "parent", "child", "origin" (4x4), "axis" (unit), "lower", "upper", "velocity"}.
    What a file leaves out: xyz and rpy are 0, the axis is (1, 0, 0), and limits are infinite."""
    # TODO: README step 2
    raise NotImplementedError("parse joints")


def chain_to(joints: dict, base: str, tip: str) -> list:
    """Joint names from link base to link tip. Every link has one parent joint, so walk up from the tip."""
    # TODO: README step 3
    raise NotImplementedError("chain to")


def joint_motion(joint: dict, value: float) -> np.ndarray:
    """4x4 motion of the joint itself, in its own frame: turn about the axis, slide along it, or nothing."""
    # TODO: README step 4
    raise NotImplementedError("joint motion")


def fk_urdf(joints: dict, chain: list, positions: dict) -> np.ndarray:
    """T_base_tip: for each joint, first its place on the parent link, then its motion."""
    # TODO: README step 4
    raise NotImplementedError("fk urdf")


def screws_from_urdf(joints: dict, chain: list):
    """(M, Slist, names) for lab 07: pose of the tip with all joints at 0, one space screw (w, v) per moving
    joint as a column, and the names that belong to the columns."""
    # TODO: README step 5
    raise NotImplementedError("screws from urdf")


def in_order(names, values, wanted) -> np.ndarray:
    """The values that go with the wanted names. KeyError if one is missing."""
    # TODO: README step 6
    raise NotImplementedError("in order")


def outside_limits(joints: dict, positions: dict) -> list:
    """Names of the joints whose position is below lower or above upper, in alphabetical order."""
    # TODO: README step 6
    raise NotImplementedError("outside limits")
