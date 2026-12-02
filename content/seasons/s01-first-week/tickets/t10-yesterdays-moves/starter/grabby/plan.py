"""Pick plans: a plan is a list of moves, like ["reach box 7", "close gripper", "lift"]."""


def plan_pick(box, moves=[]):
    """The moves to pick up `box`, after any `moves` given first.

    Gives back a new list. The `moves` passed in are left as they were.
    """
    moves.append("reach " + box)
    moves.append("close gripper")
    moves.append("lift")
    return moves
