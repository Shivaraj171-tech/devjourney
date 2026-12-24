"""Quintic polynomials: match position, speed AND acceleration at both ends.

    x(t) = c0 + c1 t + c2 t² + c3 t³ + c4 t⁴ + c5 t⁵

Six conditions, six coefficients: one row of a 6 x 6 linear system per condition. Each row
is x, dx/dt or d²x/dt² written out at t = 0 or t = T, so A c = b with b the values we want.
"""
from traj.cubic import evaluate
from vel.linalg import solve


def quintic(x0, x1, v0, v1, a0, a1, T):
    """[c0, ..., c5] of the quintic from (x0, v0, a0) at t = 0 to (x1, v1, a1) at t = T."""
    A = [
        [1, 0, 0, 0, 0, 0],                                  # x(0)   = x0
        [0, 1, 0, 0, 0, 0],                                  # x'(0)  = v0
        [0, 0, 2, 0, 0, 0],                                  # x''(0) = a0
        [1, T, T ** 2, T ** 3, T ** 4, T ** 5],              # x(T)   = x1
        [0, 1, 2 * T, 3 * T ** 2, 4 * T ** 3, 5 * T ** 4],   # x'(T)  = v1
        [0, 0, 2, 6 * T, 12 * T ** 2, 20 * T ** 3],          # x''(T) = a1
    ]
    return solve(A, [x0, v0, a0, x1, v1, a1])


def quintic_timing(t, T):
    """(s, ds/dt, d²s/dt²) of the rest-to-rest quintic s = 10 τ³ - 15 τ⁴ + 6 τ⁵, τ = t / T."""
    t = min(T, max(0.0, t))
    return evaluate([0.0, 0.0, 0.0, 10 / T ** 3, -15 / T ** 4, 6 / T ** 5], t)


def retarget(state, q_new, T):
    """Quintics that take over mid-move: from state = [(x, v, a) per joint] to rest at q_new.

    Returns a function t -> [(x, v, a) per joint], with t = 0 at the moment of the change.
    """
    joints = [quintic(x, goal, v, 0.0, a, 0.0, T) for (x, v, a), goal in zip(state, q_new)]
    return lambda t: [evaluate(c, min(T, max(0.0, t))) for c in joints]
