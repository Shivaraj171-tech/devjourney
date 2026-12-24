"""Finger forces that carry a load: the share each finger takes, plus a squeeze.

Flat grasp in the x-z plane: two contacts p1, p2 and a load [fx, fz, m] on the object (the
moment about the object's middle, counted from x towards z). Three equations, four unknown
forces, so there is a choice.

  1. The smallest forces that balance the load: f = G^T (G G^T)^-1 (-load).
  2. Any squeeze along the line between the contacts can be added: equal and opposite, so the
     object doesn't notice. These are the internal forces.

Friction needs the squeeze. Take just enough of it to bring both forces into their cones.
"""
import math

from grasp.cone import holds
from rigid.mat import mat_vec, matmul, transpose
from vel.linalg import solve


def grasp_matrix(p1, p2):
    """3x4: the total [fx, fz, m] on the object = G [f1x, f1z, f2x, f2z]. Points seen from its middle."""
    return [[1.0, 0.0, 1.0, 0.0],
            [0.0, 1.0, 0.0, 1.0],
            [-p1[1], p1[0], -p2[1], p2[0]]]


def smallest_forces(p1, p2, load):
    """The balancing forces with the smallest sum of squares, as (f1, f2)."""
    A = grasp_matrix(p1, p2)
    At = transpose(A)
    f = mat_vec(At, solve(matmul(A, At), [-x for x in load]))
    return f[:2], f[2:]


def finger_forces(p1, n1, p2, n2, mu, load, step=0.05, most=200.0):
    """(f1, f2) that balance the load with the least squeeze that keeps both contacts from slipping."""
    f1, f2 = smallest_forces(p1, p2, load)
    d = math.dist(p1, p2)
    line = [(b - a) / d for a, b in zip(p1, p2)]  # from contact 1 to contact 2
    squeeze = 0.0
    while squeeze <= most:
        g1 = [f + squeeze * x for f, x in zip(f1, line)]
        g2 = [f - squeeze * x for f, x in zip(f2, line)]
        if holds(g1, n1, mu) and holds(g2, n2, mu):
            return g1, g2
        squeeze += step
    raise ValueError("no squeeze up to the limit holds this load")
