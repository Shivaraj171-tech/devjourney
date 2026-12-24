"""Moment of inertia about the shoulder: how hard the whole arm is to swing.

Inertia is listed about a link's own centre of mass. Turning it about an axis a distance d
away costs more (the parallel-axis theorem):

    I_axis = I_com + m d^2

d is the distance from the axis to the centre of mass in the pose the arm has NOW.
"""
import math

from dyn.bodies import I1, I2, LC1, LC2, M1, M2
from vel.two_link import L1


def about_axis(I_com, m, d):
    """A body's inertia about a parallel axis d metres from its centre of mass."""
    return I_com + m * d ** 2


def forearm_distance(q2):
    """Shoulder to the forearm's centre of mass, for elbow angle q2 (0 = stretched out)."""
    return math.sqrt(L1 ** 2 + LC2 ** 2 + 2 * L1 * LC2 * math.cos(q2))


def shoulder_inertia(q2):
    """The whole arm's inertia about the shoulder, elbow locked at q2, in kg m^2."""
    return about_axis(I1, M1, LC1) + about_axis(I2, M2, forearm_distance(q2))
