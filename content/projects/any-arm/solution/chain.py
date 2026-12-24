"""Forward kinematics for any arm, from its DH table."""
import math


def mul(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(4)) for j in range(4)] for i in range(4)]


def link(a, alpha, d, theta):
    ct, st = math.cos(theta), math.sin(theta)
    ca, sa = math.cos(alpha), math.sin(alpha)
    return [
        [ct, -st * ca, st * sa, a * ct],
        [st, ct * ca, -ct * sa, a * st],
        [0, sa, ca, d],
        [0, 0, 0, 1],
    ]


def poses(table, q):
    here = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]
    out = []
    for (a, alpha, d, offset), angle in zip(table, q):
        here = mul(here, link(a, alpha, d, angle + offset))
        out.append(here)
    return out


def hand(table, q):
    last = poses(table, q)[-1]
    return last[0][3], last[1][3], last[2][3]
