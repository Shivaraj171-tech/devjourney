"""Shortcuts: fewer poses, same start, same goal, still free."""
from plan.edge import move_is_free


def shorten(way, posts):
    """From each pose jump to the furthest later pose that a free move reaches."""
    return way  # TODO
