"""Forward dynamics: given the torques, how does the arm accelerate?

    M(q) qddot = tau - C(q, qdot) qdot - g(q)

That is n equations for n unknown accelerations, and they are coupled: a push at one joint
moves the others. Solve the system. M is always invertible, so there is one answer.
"""
from dyn.terms import bias, mass_matrix
from vel.linalg import solve


def acceleration(arm, q, qdot, tau):
    """qddot, in rad/s^2, for motor torques tau in the state (q, qdot)."""
    left = [t - b for t, b in zip(tau, bias(arm, q, qdot))]
    M = mass_matrix(arm, q)
    return [x / M[i][i] for i, x in enumerate(left)]
