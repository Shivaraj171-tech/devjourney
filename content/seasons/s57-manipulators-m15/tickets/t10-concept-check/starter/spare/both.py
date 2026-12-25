"""Two tasks, one after the other: the first may never suffer."""
from spare.least import least
from spare.quiet import quiet


def both(J, v, row, turn):
    """Joint speeds that give the hand the speed v, and then, if possible, a second number its speed.

    row: how each joint changes the second number. For the direction of the last link it is (1, 1, 1).
    turn: how fast the second number should change. If the spare joint can't change it, leave it.
    """
    first, spare = least(J, v), quiet(J)
    gain = sum(r * s for r, s in zip(row, spare))
    if abs(gain) < 1e-6:
        return first
    already = sum(r * f for r, f in zip(row, first))
    share = (turn - already) / gain
    return [f + share * s for f, s in zip(first, spare)]
