"""Three messages with the field names ROS uses. Read only. (ROS splits a time into seconds and nanoseconds.)"""
from dataclasses import dataclass, field


@dataclass
class JointState:
    stamp: float  # when the joints were measured, seconds
    name: list
    position: list  # radians, in the order of `name`


@dataclass
class Point:
    positions: list
    velocities: list
    time_from_start: float  # seconds since the start of the whole move


@dataclass
class JointTrajectory:
    joint_names: list
    points: list = field(default_factory=list)
