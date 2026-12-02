"""Pick plans: a plan is a list of moves, like ["reach box 7", "close gripper", "lift"]."""


def plan_pick(box, moves=None):
    """The moves to pick up `box`, after any `moves` given first.

    Gives back a new list. The `moves` passed in are left as they were.
    """
    if moves is None:
        plan = []
    else:
        plan = list(moves)
    plan.append("reach " + box)
    plan.append("close gripper")
    plan.append("lift")
    return plan
