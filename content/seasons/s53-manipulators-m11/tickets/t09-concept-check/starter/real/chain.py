"""Where the hand is, from the robot file."""
from real.mat import mul, origin, turn


def hand(joints, angles):
    """The 4x4 pose of the last link in the base frame.

    joints: the moving joints from base to hand, as read_joints gives them. angles: radians.
    """
    return frames(joints, angles)[-1]


def frames(joints, angles):
    """The pose of every link on the way, from base to hand."""
    T = origin((0, 0, 0), (0, 0, 0))
    out = []
    for joint, q in zip(joints, angles):
        T = mul(T, origin(joint["xyz"], joint["rpy"]))
        T = mul(T, turn(joint["axis"], q))
        out.append(T)
    return out
