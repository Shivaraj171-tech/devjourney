"""4x4 matrices as lists of rows. Read only."""
import math


def mul(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(4)) for j in range(4)] for i in range(4)]


def turn(axis, q):
    """A turn by q about a unit axis (Rodrigues)."""
    x, y, z = axis
    c, s, t = math.cos(q), math.sin(q), 1 - math.cos(q)
    return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y, 0.0],
            [t * x * y + s * z, t * y * y + c, t * y * z - s * x, 0.0],
            [t * x * z - s * y, t * y * z + s * x, t * z * z + c, 0.0],
            [0.0, 0.0, 0.0, 1.0]]


def origin(xyz, rpy):
    """A URDF <origin>: roll about x, then pitch about y, then yaw about z, all fixed axes. Then the shift."""
    r, p, y = rpy
    T = mul(turn((0, 0, 1), y), mul(turn((0, 1, 0), p), turn((1, 0, 0), r)))
    for i in range(3):
        T[i][3] = xyz[i]
    return T
