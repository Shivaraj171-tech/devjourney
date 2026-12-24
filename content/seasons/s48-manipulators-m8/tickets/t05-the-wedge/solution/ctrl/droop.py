"""Where does an arm on PD control come to rest when gravity pulls on it?

At rest the damper gives nothing, so the springs alone carry the arm:

    kp (q_goal - q) = g(q)

A spring only pulls when it is stretched, so the arm stops short of the goal. q is on both
sides: start at the goal and repeat q <- q_goal - g(q) / kp until it stops changing.
"""
from dyn.gravity import gravity_torques


def rest_pose(q_goal, kp, rounds=60):
    """The pose where springs of stiffness kp (one per joint) balance gravity."""
    q = list(q_goal)
    for _ in range(rounds):
        q = [goal - g / k for goal, g, k in zip(q_goal, gravity_torques(q), kp)]
    return q


def droop(q_goal, kp):
    """q_goal - q at rest, per joint, in radians."""
    return [goal - x for goal, x in zip(q_goal, rest_pose(q_goal, kp))]
