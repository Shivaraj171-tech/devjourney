"""Run a move more slowly than it was planned."""
from real.msgs import JointTrajectory, Point


def slow(message, percent):
    """The same move at `percent` of its speed (100: as planned)."""
    s = percent / 100
    points = [Point(p.positions, [v * s for v in p.velocities], p.time_from_start / s) for p in message.points]
    return JointTrajectory(message.joint_names, points)
