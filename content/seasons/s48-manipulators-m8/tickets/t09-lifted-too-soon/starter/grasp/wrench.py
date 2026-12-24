"""What a force does to an object: it pushes, and it turns.

A force f at the point p pushes the object with f, and turns it about its centre of mass c with
the moment (p - c) x f. Both together are a wrench, moment first:

    w = [ (p - c) x f ,  f ]

The weight acts at c, so it has no moment about c. An object in the air stays where it is when
all wrenches on it add up to zero.
"""
from vel.geometric import cross

G = 9.81


def wrench(p, f, c):
    """[mx, my, mz, fx, fy, fz] of a force f at p, about the centre of mass c. All in base axes."""
    arm = [a - b for a, b in zip(p, c)]
    return cross(arm, f) + list(f)


def left_over(contacts, mass, c):
    """The total wrench of contacts = [(p, f), ...] and the weight. All zeros: the object rests."""
    total = [0.0, 0.0, 0.0, 0.0, 0.0, -mass * G]
    for p, f in contacts:
        total = [a + b for a, b in zip(total, wrench(p, f, c))]
    return total
