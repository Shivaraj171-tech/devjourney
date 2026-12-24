"""Inverse dynamics of the upright two-link arm: which torques produce this motion?

    tau = M(q) qddot + C(q, qdot) qdot + g(q)

Run the same path k times slower and the first two terms shrink by k^2: qddot has two time
derivatives, and C(q, qdot) qdot has two speeds in it. g(q) has no time in it and stays.
"""
from dyn.coriolis2 import velocity_torques
from dyn.gravity import gravity_torques
from dyn.mass2 import mass_matrix
from rigid.mat import mat_vec
from traj.quintic import quintic_timing


def torques(q, qdot, qddot):
    """[shoulder, elbow] in N m."""
    parts = mat_vec(mass_matrix(q), qddot), velocity_torques(q, qdot), gravity_torques(q)
    return [sum(p) for p in zip(*parts)]


def move_torques(q0, q1, T, samples=40):
    """[(q, tau)] along the quintic rest-to-rest move from q0 to q1 in T seconds."""
    out = []
    for k in range(samples + 1):
        s, sd, sdd = quintic_timing(T * k / samples, T)
        D = [b - a for a, b in zip(q0, q1)]
        q = [a + s * d for a, d in zip(q0, D)]
        out.append((q, torques(q, [sd * d for d in D], [sdd * d for d in D])))
    return out


def retimed(q, tau, k):
    """The torque at pose q when the same move runs k times slower. tau: the torque now."""
    g = gravity_torques(q)
    return [gi + (t - gi) / k ** 2 for t, gi in zip(tau, g)]


def slow_down(q0, q1, T, limits, k_max=10.0):
    """The smallest stretch k >= 1 (in steps of 0.01) that keeps every torque within limits."""
    now = move_torques(q0, q1, T)
    for step in range(100, round(100 * k_max) + 1):
        k = step / 100
        if all(abs(t) <= lim for q, tau in now for t, lim in zip(retimed(q, tau, k), limits)):
            return k
    raise ValueError("no slowdown helps: the motors can't even hold the arm up along this path")
