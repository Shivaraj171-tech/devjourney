"""How hard must two fingers squeeze a box so that it doesn't slip out?

Each finger presses with N from its side, and friction can carry up to mu N per finger. Together
they must carry the box's weight and also speed it up when the arm lifts:

    2 mu N >= m (g + a)            so        N = m (g + a) / (2 mu)

`a` is the largest upward acceleration of the move. The margin is for what we don't know.
"""
G = 9.81


def squeeze_needed(mass, mu, a_up=0.0, margin=1.0):
    """The normal force per finger, in N."""
    return margin * mass * (G + a_up) / (2 * mu)


def peak_acceleration(height, seconds):
    """The largest acceleration of a rest-to-rest quintic lift (Module 5): 10/sqrt(3) h / T²."""
    return 10 / 3 ** 0.5 * height / seconds ** 2
