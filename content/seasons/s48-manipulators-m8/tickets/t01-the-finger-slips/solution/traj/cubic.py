"""Cubic polynomials: leave x0 at speed v0, arrive at x1 at speed v1, T seconds later.

    x(t) = a0 + a1 t + a2 t² + a3 t³

Four conditions fix the four numbers. At t = 0: a0 = x0 and a1 = v0. At t = T, with D = x1 - x0:

    a2 T² + a3 T³  = D - v0 T
    2 a2 T + 3 a3 T² = v1 - v0

With v0 = v1 = 0 this is a move from rest to rest. Other speeds let the arm pass THROUGH a
waypoint without stopping: the next cubic starts at the speed the last one ended with.
"""


def cubic(x0, x1, v0, v1, T):
    """[a0, a1, a2, a3] of the cubic from (x0, v0) at t = 0 to (x1, v1) at t = T."""
    D = x1 - x0
    a2 = (3 * D - (2 * v0 + v1) * T) / T ** 2
    a3 = (-2 * D + (v0 + v1) * T) / T ** 3
    return [x0, v0, a2, a3]


def evaluate(coeffs, t):
    """(x, dx/dt, d²x/dt²) at time t of the polynomial c0 + c1 t + c2 t² + ... (any degree)."""
    x = sum(c * t ** k for k, c in enumerate(coeffs))
    v = sum(k * c * t ** (k - 1) for k, c in enumerate(coeffs) if k >= 1)
    a = sum(k * (k - 1) * c * t ** (k - 2) for k, c in enumerate(coeffs) if k >= 2)
    return x, v, a


def cubic_timing(t, T):
    """(s, ds/dt, d²s/dt²) of the rest-to-rest cubic s = 3 τ² - 2 τ³, τ = t / T."""
    t = min(T, max(0.0, t))
    return evaluate([0.0, 0.0, 3 / T ** 2, -2 / T ** 3], t)


def through(q0, via, q1, v_via, T1, T2):
    """Two cubics per joint, q0 -> via -> q1, passing `via` at joint speeds v_via.

    Returns a function t -> (q, qdot): T1 seconds to the waypoint, T2 more to the goal.
    """
    first = [cubic(a, m, 0.0, v, T1) for a, m, v in zip(q0, via, v_via)]
    second = [cubic(m, b, v, 0.0, T2) for m, b, v in zip(via, q1, v_via)]

    def at(t):
        t = min(T1 + T2, max(0.0, t))
        parts = [evaluate(c, t) for c in first] if t < T1 else [evaluate(c, t - T1) for c in second]
        return [p[0] for p in parts], [p[1] for p in parts]

    return at
