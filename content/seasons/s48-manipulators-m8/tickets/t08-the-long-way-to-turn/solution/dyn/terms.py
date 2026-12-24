"""M(q), g(q) and the bias of any arm, by asking Newton-Euler the right questions.

    tau = M(q) qddot + C(q, qdot) qdot + g(q)

Set inputs to zero and terms drop out. At rest with no acceleration only g is left. With no
acceleration, C qdot + g is left (the "bias"). At rest, without gravity, with qddot = 1 on one
joint and 0 on the others, one column of M is left.
"""
from dyn.newton_euler import newton_euler


def gravity(arm, q):
    """g(q): the torques that hold the arm still."""
    zero = [0.0] * len(q)
    return newton_euler(arm, q, zero, zero)


def bias(arm, q, qdot):
    """C(q, qdot) qdot + g(q): the torques for moving on at constant joint speeds."""
    return newton_euler(arm, q, qdot, [0.0] * len(q))


def mass_matrix(arm, q):
    """M(q), n x n, one column per Newton-Euler call."""
    n = len(q)
    columns = []
    for j in range(n):
        unit = [1.0 if i == j else 0.0 for i in range(n)]
        columns.append(newton_euler(arm, q, [0.0] * n, unit, g=0.0))
    return [[columns[j][i] for j in range(n)] for i in range(n)]
