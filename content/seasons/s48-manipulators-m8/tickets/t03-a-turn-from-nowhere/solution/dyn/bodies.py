"""What the links weigh, and where. One row per link: (mass, centre of mass, inertia).

mass in kg. The centre of mass is a point in the link's own DH frame, in metres. The inertia is
a 3x3 tensor about the centre of mass, axes along that frame, in kg m^2.
"""
from kin.arm3_dh import ARM3_DH
from kin.ur5e import UR5E_DH
from vel.two_link import L1, L2

G = 9.81  # m/s^2

# The upright two-link arm (ik/upright.py): two uniform rods, our own numbers.
M1, M2 = 2.0, 1.5              # kg
LC1, LC2 = L1 / 2, L2 / 2      # joint to centre of mass, m
I1 = M1 * L1 ** 2 / 12         # a rod about its centre, kg m^2
I2 = M2 * L2 ** 2 / 12


def _diag(x, y, z):
    return [[x, 0.0, 0.0], [0.0, y, 0.0], [0.0, 0.0, z]]


# The 3-DOF arm (kin/arm3_dh.py): a column and two rods, our own numbers.
ARM3 = (ARM3_DH, [
    (3.0, (0.0, -0.15, 0.0), _diag(0.0237, 0.0024, 0.0237)),
    (2.0, (-0.20, 0.0, 0.0), _diag(0.0016, 0.0275, 0.0275)),
    (1.2, (-0.15, 0.0, 0.0), _diag(0.00096, 0.0095, 0.0095)),
])

# The UR5e: masses, centres of mass and tensors from Universal Robots' own description files.
UR5E = (UR5E_DH, [
    (3.761, (0.0, -0.02561, 0.00193),
     [[0.0070021, 0.00000073, -0.00001053], [0.00000073, 0.00648091, 0.00049994], [-0.00001053, 0.00049994, 0.00657286]]),
    (8.058, (0.2125, 0.0, 0.11336),
     [[0.01505885, -0.000054, 0.00000563], [-0.000054, 0.33388086, -0.00000181], [0.00000563, -0.00000181, 0.33247207]]),
    (2.846, (0.15, 0.0, 0.0265),
     [[0.00399632, -0.00001365, 0.00137272], [-0.00001365, 0.07879254, -0.0000066], [0.00137272, -0.0000066, 0.0784851]]),
    (1.37, (0.0, -0.0018, 0.01634),
     [[0.00165491, -0.00000282, -0.00000438], [-0.00000282, 0.00135962, 0.00010157], [-0.00000438, 0.00010157, 0.00126279]]),
    (1.3, (0.0, 0.0018, 0.01634),
     [[0.00135617, -0.00000274, 0.00000444], [-0.00000274, 0.00127827, -0.00005048], [0.00000444, -0.00005048, 0.00096614]]),
    (0.365, (0.0, 0.0, -0.001159),
     [[0.00018694, 0.00000006, -0.00000017], [0.00000006, 0.00018908, -0.00000092], [-0.00000017, -0.00000092, 0.00025756]]),
])
