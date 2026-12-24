"""Where things are, for the pictures: the upright arm above an object, its two fingers, outlines.

The object and the fingers live in the vertical x-z plane of the upright two-link arm. A point
in that plane is (x, z). Lines and arrows for viz need all three coordinates, so y = 0 goes in.
"""
from ik.two_link_ik import ik_2link
from ik.upright import upright_links


def at(p):
    """(x, z) -> [x, 0, z]."""
    return [p[0], 0.0, p[1]]


def outline(corners):
    """The closed outline of a flat shape, as line segments."""
    return [(at(a), at(b)) for a, b in zip(corners, corners[1:] + corners[:1])]


def fingers(palm, contacts):
    """Straight fingers from the palm to each contact."""
    return [(at(palm), at(p)) for p in contacts]


def lower_to(palm, height=0.15, steps=24):
    """The arm comes down from `height` above to the palm: a list of poses for viz.arm3d."""
    poses = []
    for k in range(steps + 1):
        s = k / steps
        poses.append(upright_links(ik_2link(palm[0], palm[1] + height * (1 - s) ** 2)))
    return poses
