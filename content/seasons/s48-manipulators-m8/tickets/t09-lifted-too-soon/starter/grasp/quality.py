"""How good is a grasp? The size of the worst knock it can take.

Give the fingers one newton of push in total. What they can do then is the convex hull of the
primitive wrenches. The grasp quality epsilon is the distance from the origin to the nearest
face of that hull: the biggest wrench that can come from ANY side and still be answered.

A wrench mixes a moment (N m) with forces (N). Distances only make sense when all numbers are
in the same unit, so moments are divided by a length L of the object.
"""
import math

from grasp.closure import cone_edges
from vel.geometric import cross


def scaled_wrenches(contacts, mu, L):
    """(m / L, fx, fz) for every cone edge of every contact (p, n)."""
    out = []
    for p, n in contacts:
        for f in cone_edges(n, mu):
            m = p[0] * f[1] - p[1] * f[0]
            out.append([m / L, f[0], f[1]])
    return out


def epsilon(contacts, mu, L, tol=1e-9):
    """Distance from the origin to the nearest face of the hull. 0 if the origin isn't inside it."""
    W = scaled_wrenches(contacts, mu, L)
    best = None
    for i in range(len(W)):
        for j in range(i):
            for k in range(j):
                u = cross([a - b for a, b in zip(W[i], W[k])], [a - b for a, b in zip(W[j], W[k])])
                size = math.hypot(*u)
                if size < tol:
                    continue
                u = [x / size for x in u]
                d = sum(a * b for a, b in zip(u, W[k]))
                if d < 0:
                    u, d = [-x for x in u], -d
                reach = [sum(a * b for a, b in zip(u, w)) for w in W]
                if min(reach) >= d - tol:
                    return 0.0  # the whole hull lies beyond this face: the origin isn't inside
                if max(reach) <= d + tol:  # a face of the hull
                    best = d if best is None else min(best, d)
    return best or 0.0
