"""Read a robot description file (URDF)."""
import xml.etree.ElementTree as ET


def numbers(tag, key, default):
    """Three numbers like "0 0 0.1625" from a tag, or the default when the tag or the key is missing."""
    text = default if tag is None else tag.get(key, default)
    return [float(x) for x in text.split()]


def read_joints(text):
    """One dict per joint, in the order of the file:

    name, type, parent, child: text. xyz, rpy, axis: three numbers each.
    limit: a dict with lower, upper and velocity, or None when the file gives none.
    """
    return []  # TODO
