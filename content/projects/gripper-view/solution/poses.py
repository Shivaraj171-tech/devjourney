"""A small pose toolkit: 4x4 matrices as lists of rows."""
import math


def mul(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(4)) for j in range(4)] for i in range(4)]


def shift(x, y, z):
    return [[1, 0, 0, x], [0, 1, 0, y], [0, 0, 1, z], [0, 0, 0, 1]]


def turn_z(angle):
    c, s = math.cos(angle), math.sin(angle)
    return [[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]


def inverse(T):
    rows = []
    for i in range(3):
        back = [T[0][i], T[1][i], T[2][i]]
        moved = -sum(back[k] * T[k][3] for k in range(3))
        rows.append(back + [moved])
    return rows + [[0, 0, 0, 1]]


def box_in_gripper(T_base_gripper, T_base_box):
    return mul(inverse(T_base_gripper), T_base_box)
