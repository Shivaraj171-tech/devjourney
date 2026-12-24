"""Inverse dynamics for ANY arm of revolute joints: the recursive Newton-Euler algorithm.

Outward, base to tip: how each link moves. A link has its parent's motion plus what its own
joint adds. Inward, tip to base: Newton (F = m a) and Euler (N = I alpha + w x I w) give the
force and moment each link needs, and each joint also carries everything further out.

Gravity is one line: start with the base accelerating UPWARDS at g. For the links that feels
exactly like standing still on Earth.

Everything is in base axes. An arm is (dh_table, links), as in dyn/bodies.py.
"""
from dyn.bodies import G
from kin.dh import fk_dh_frames
from rigid.mat import mat_vec, matmul, transpose
from rigid.transform import T_apply, rotation_of
from vel.geometric import cross, origin, z_axis


def add(*vectors):
    return [sum(xs) for xs in zip(*vectors)]


def scale(s, v):
    return [s * x for x in v]


def sub(a, b):
    return [x - y for x, y in zip(a, b)]


def carried(a, w, alpha, r):
    """Acceleration of a point r away from a point that accelerates at a, on the same rigid body."""
    return add(a, cross(alpha, r), cross(w, cross(w, r)))


def newton_euler(arm, q, qdot, qddot, g=G):
    """The joint torques, in N m, that give arm the accelerations qddot in the state (q, qdot)."""
    table, links = arm
    F = fk_dh_frames(table, q)
    w, alpha, a = [0.0] * 3, [0.0] * 3, [0.0, 0.0, g]
    needs = []
    for i, (m, com, inertia) in enumerate(links):  # outward
        z = z_axis(F[i])
        alpha = add(alpha, scale(qddot[i], z), cross(w, scale(qdot[i], z)))
        w = add(w, scale(qdot[i], z))
        to_com = sub(T_apply(F[i + 1], com), origin(F[i]))
        to_next = sub(origin(F[i + 1]), origin(F[i]))
        R = rotation_of(F[i + 1])
        spin = matmul(matmul(R, inertia), transpose(R))  # the tensor in base axes
        force = scale(m, carried(a, w, alpha, to_com))
        moment = add(mat_vec(spin, alpha), cross(w, mat_vec(spin, w)))
        needs.append((z, to_com, to_next, force, moment))
        a = carried(a, w, alpha, to_next)
    tau, f, n = [], [0.0] * 3, [0.0] * 3  # f, n: what the next link out asks of this one
    for z, to_com, to_next, force, moment in reversed(needs):  # inward
        n = add(moment, cross(to_com, force), n, cross(to_next, f))
        f = add(force, f)
        tau.append(sum(x * y for x, y in zip(z, n)))
    return tau[::-1]
