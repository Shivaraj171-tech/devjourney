"""Check a move against the limits in the robot file."""


def problem(joints, times, path):
    """What is wrong with a move, as a text with the joint's name, or None when it may be sent.

    joints: as read_joints gives them. times: seconds. path: one list of angles per time.
    """
    for i, joint in enumerate(joints):
        limit = joint["limit"]
        for t, angles in zip(times, path):
            if not limit["lower"] <= angles[i] <= limit["upper"]:
                return f"{joint['name']} leaves its range at {t:.1f} s"
        for k in range(len(path) - 1):
            speed = abs(path[k + 1][i] - path[k][i]) / (times[k + 1] - times[k])
            if speed > limit["velocity"]:
                return f"{joint['name']} is too fast at {times[k]:.1f} s"
    return None
