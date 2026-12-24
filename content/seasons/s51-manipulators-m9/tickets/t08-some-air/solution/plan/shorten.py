"""Shortcuts: fewer poses, same start, same goal, still free."""
from plan.edge import move_is_free


def shorten(way, posts):
    """From each pose jump to the furthest later pose that a free move reaches."""
    short, i = [way[0]], 0
    while i < len(way) - 1:
        j = len(way) - 1
        while j > i + 1 and not move_is_free(way[i], way[j], posts):
            j -= 1
        short.append(way[j])
        i = j
    return short
