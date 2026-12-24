"""Holding the upright two-link arm still: the torque each motor needs against gravity.

A weight pulls straight down, so its torque about a joint is

    weight x HORIZONTAL distance from the joint to the centre of mass

A motor holds up everything beyond its joint: the elbow carries the forearm, the shoulder
carries both links. Angles are ik/upright.py's: from the x axis, positive lifting, and q2 is
measured from the upper arm.
"""
import math

from dyn.bodies import G, LC1, LC2, M1, M2
from vel.two_link import L1


def centres_of_mass(q):
    """[x, 0, z] of the two links' centres of mass."""
    c1, s1 = math.cos(q[0]), math.sin(q[0])
    c12, s12 = math.cos(q[0] + q[1]), math.sin(q[0] + q[1])
    return [[LC1 * c1, 0.0, LC1 * s1], [L1 * c1 + LC2 * c12, 0.0, L1 * s1 + LC2 * s12]]


def gravity_torques(q):
    """[shoulder, elbow] in N m: what the motors supply to hold pose q."""
    elbow = M2 * G * LC2 * math.cos(q[0] + q[1])
    shoulder = M1 * G * LC1 * math.cos(q[0]) + M2 * G * L1 * math.cos(q[0]) + elbow
    return [shoulder, elbow]
