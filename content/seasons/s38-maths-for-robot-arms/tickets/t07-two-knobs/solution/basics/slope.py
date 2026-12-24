"""Slopes: how fast something changes."""


def speed_at(q, i, dt):
    """The speed at reading i, from the readings just before and just after it.

    q: positions in radians, one every dt seconds. Works for every i except the two ends.
    """
    change = q[i + 1] - q[i - 1]
    time = 2 * dt
    return change / time
