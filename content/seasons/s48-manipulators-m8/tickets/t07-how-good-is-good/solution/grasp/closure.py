"""Force closure: can the fingers answer a push or a twist from ANY side?

Every contact can push along the edges of its friction cone, and along any mix of them. Each
edge gives one wrench on the object, here for a flat grasp and seen from the object's middle:

    w = (moment / L, fx, fz)          L: a length of the object's size, so that all three are in N

The grasp has force closure if positive amounts of these wrenches can add up to anything. That
fails as soon as there is a plane through the origin with all of them on one side: nothing
pushes towards the other side. It is enough to try the planes through two of the wrenches.
"""
import math

from vel.geometric import cross
from vel.linalg import rank


def cone_edges(n, mu):
    """The two edges of the flat friction cone around the unit normal n = (nx, nz)."""
    t = (-n[1], n[0])
    return [(n[0] + s * mu * t[0], n[1] + s * mu * t[1]) for s in (1, -1)]


def primitive_wrenches(contacts, mu, L):
    """Two wrenches (m / L, fx, fz) for each contact (p, n), points seen from the object's middle."""
    out = []
    for p, n in contacts:
        for f in cone_edges(n, mu):
            out.append([(p[0] * f[1] - p[1] * f[0]) / L, f[0], f[1]])
    return out


def one_sided(W, tol=1e-9):
    """True if some plane through the origin has all wrenches on one side (or on the plane)."""
    for i in range(len(W)):
        for j in range(i):
            u = cross(W[i], W[j])
            if math.hypot(*u) < tol:
                continue  # the two are parallel and span no plane
            side = [sum(a * b for a, b in zip(u, w)) for w in W]
            if min(side) > -tol or max(side) < tol:
                return True
    return False


def force_closure(contacts, mu, L=0.04):
    W = primitive_wrenches(contacts, mu, L)
    return rank(W) == 3 and not one_sided(W)
