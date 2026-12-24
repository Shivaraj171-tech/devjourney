"""Round the corners of a way, so that the arm doesn't have to stop at them."""
from plan.edge import between, move_is_free


def round_corners(way, share, points=8):
    """The way with each inner corner replaced by a curve.

    share: how much of each move the curve may use, 0 (keep the corner) to 0.5.
    """
    out = [way[0]]
    for a, corner, b in zip(way, way[1:], way[2:]):
        start, end = between(corner, a, share), between(corner, b, share)
        for k in range(points + 1):
            t = k / points
            out.append(between(between(start, corner, t), between(corner, end, t), t))
    out.append(way[-1])
    return out


def is_free(way, posts):
    return all(move_is_free(a, b, posts) for a, b in zip(way, way[1:]))


def smooth_way(way, posts):
    """The roundest version of the way that is still free, and the share it used."""
    for share in (0.5, 0.4, 0.3, 0.2, 0.1, 0.0):
        curve = round_corners(way, share)
        if is_free(curve, posts):
            return curve, share
    return None, None
