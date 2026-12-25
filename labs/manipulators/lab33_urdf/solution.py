"""Lab 33 reference solution: read a URDF, walk its tree, and turn it into the kinematics of Module 2."""

from __future__ import annotations

import xml.etree.ElementTree as ET

import numpy as np

from labs.manipulators.lab01_rotations.solution import rot_x, rot_y, rot_z
from labs.manipulators.lab03_axis_angle.solution import exp_so3
from labs.manipulators.lab05_transforms.solution import make_transform


def numbers(text: str) -> np.ndarray:
    return np.array([float(v) for v in text.split()])


def rpy_matrix(rpy) -> np.ndarray:
    """URDF's roll, pitch, yaw about the parent's fixed x, y, z axes: R = Rz(yaw) Ry(pitch) Rx(roll)."""
    return rot_z(rpy[2]) @ rot_y(rpy[1]) @ rot_x(rpy[0])


def parse_joints(xml: str) -> dict:
    """name -> {"type", "parent", "child", "origin" (4x4), "axis" (unit), "lower", "upper", "velocity"}.
    What a file leaves out: xyz and rpy are 0, the axis is (1, 0, 0), and limits are infinite."""
    joints = {}
    for j in ET.fromstring(xml).findall("joint"):
        origin, axis, limit = j.find("origin"), j.find("axis"), j.find("limit")
        origin = {} if origin is None else origin.attrib
        limit = {} if limit is None else limit.attrib
        a = numbers("1 0 0" if axis is None else axis.get("xyz", "1 0 0"))
        joints[j.get("name")] = {
            "type": j.get("type"), "parent": j.find("parent").get("link"), "child": j.find("child").get("link"),
            "origin": make_transform(rpy_matrix(numbers(origin.get("rpy", "0 0 0"))), numbers(origin.get("xyz", "0 0 0"))),
            "axis": a / np.linalg.norm(a),
            "lower": float(limit.get("lower", -np.inf)), "upper": float(limit.get("upper", np.inf)),
            "velocity": float(limit.get("velocity", np.inf)),
        }
    return joints


def chain_to(joints: dict, base: str, tip: str) -> list:
    """Joint names from link base to link tip. Every link has one parent joint, so walk up from the tip."""
    above = {j["child"]: name for name, j in joints.items()}
    out, link = [], tip
    while link != base:
        if link not in above:
            raise ValueError(f"no way from {base} to {tip}")
        out.append(above[link])
        link = joints[above[link]]["parent"]
    return out[::-1]


def joint_motion(joint: dict, value: float) -> np.ndarray:
    """4x4 motion of the joint itself, in its own frame: turn about the axis, slide along it, or nothing."""
    if joint["type"] in ("revolute", "continuous"):
        return make_transform(exp_so3(joint["axis"] * value), np.zeros(3))
    if joint["type"] == "prismatic":
        return make_transform(np.eye(3), joint["axis"] * value)
    if joint["type"] == "fixed":
        return np.eye(4)
    raise ValueError(f"unknown joint type {joint['type']!r}")


def fk_urdf(joints: dict, chain: list, positions: dict) -> np.ndarray:
    """T_base_tip: for each joint, first its place on the parent link, then its motion."""
    T = np.eye(4)
    for name in chain:
        T = T @ joints[name]["origin"] @ joint_motion(joints[name], positions.get(name, 0.0))
    return T


def screws_from_urdf(joints: dict, chain: list):
    """(M, Slist, names) for lab 07: pose of the tip with all joints at 0, one space screw (w, v) per moving
    joint as a column, and the names that belong to the columns."""
    T, cols, names = np.eye(4), [], []
    for name in chain:
        j = joints[name]
        T = T @ j["origin"]
        if j["type"] == "fixed":
            continue
        axis = T[:3, :3] @ j["axis"]
        cols.append(np.concatenate([np.zeros(3), axis]) if j["type"] == "prismatic"
                    else np.concatenate([axis, -np.cross(axis, T[:3, 3])]))
        names.append(name)
    return T, np.array(cols).T, names


def in_order(names, values, wanted) -> np.ndarray:
    """The values that go with the wanted names. KeyError if one is missing."""
    by_name = dict(zip(names, values))
    return np.array([by_name[n] for n in wanted])


def outside_limits(joints: dict, positions: dict) -> list:
    """Names of the joints whose position is below lower or above upper, in alphabetical order."""
    return sorted(n for n, v in positions.items() if not joints[n]["lower"] <= v <= joints[n]["upper"])
