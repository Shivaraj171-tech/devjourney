"""Build the message that moves the arm."""
from real.arm import JOINTS
from real.msgs import JointTrajectory, Point


def to_message(path, velocities, gaps):
    """The whole move as one message.

    path, velocities: one list of six numbers per point. gaps: seconds from each point to the next.
    """
    points = [Point(path[0], velocities[0], 0.0)]
    t = 0.0
    for angles, speeds, gap in zip(path[1:], velocities[1:], gaps):
        t += gap
        points.append(Point(angles, speeds, t))
    return JointTrajectory(list(JOINTS), points)
