"""The friction cone: which forces can one contact carry without slipping?

Split the force on the object into a part along the surface normal n (pointing INTO the
object) and a part along the surface:

    fn = f . n              the push
    ft = f - fn n           the sideways part

The contact holds if it pushes, fn >= 0, and the sideways part is short enough, |ft| <= mu fn
(Coulomb). All allowed forces together form a round cone around n with half-angle atan(mu).
"""
import math


def split(f, n):
    """(fn, ft): the push along the unit normal n, and the sideways vector that is left."""
    fn = sum(a * b for a, b in zip(f, n))
    return fn, [a - fn * b for a, b in zip(f, n)]


def holds(f, n, mu, tol=1e-9):
    """True if a contact with friction coefficient mu can give the force f."""
    fn, ft = split(f, n)
    return fn >= -tol and math.hypot(*ft) <= mu * fn + tol


def cone_angle(mu):
    """How far the force may lean away from the normal, in radians."""
    return math.atan(mu)
