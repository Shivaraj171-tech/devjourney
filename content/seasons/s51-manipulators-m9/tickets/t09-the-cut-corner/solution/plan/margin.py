"""How much air to leave around a post."""


def margin(speed, error=0.01, reaction=0.05, deceleration=5.0):
    """Metres of air for an arm that moves at `speed` (m/s) and has to be able to stop.

    error: metres, reaction: seconds, deceleration: m/s^2.
    """
    travel = speed * reaction
    braking = speed ** 2 / (2 * deceleration)
    return error + travel + braking


def inflate(posts, air):
    """The same posts, each with `air` metres added to its radius."""
    return [(x, y, radius + air) for x, y, radius in posts]
