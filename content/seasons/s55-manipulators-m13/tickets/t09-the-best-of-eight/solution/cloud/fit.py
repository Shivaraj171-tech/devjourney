"""Lay a drawing over the points that were seen."""
import math


def place(pose, point):
    """Turn a point of the drawing by the pose's angle and shift it."""
    angle, (tx, ty) = pose
    c, s = math.cos(angle), math.sin(angle)
    return (c * point[0] - s * point[1] + tx, s * point[0] + c * point[1] + ty)


def middle(points):
    return (sum(p[0] for p in points) / len(points), sum(p[1] for p in points) / len(points))


def fit(drawing, seen):
    """The pose (angle, (x, y)) that lays drawing[i] as close as possible to seen[i], for all i."""
    (mx, my), (sx, sy) = middle(drawing), middle(seen)
    along = across = 0.0
    for (ax, ay), (bx, by) in zip(drawing, seen):
        ax, ay, bx, by = ax - mx, ay - my, bx - sx, by - sy
        along += ax * bx + ay * by
        across += ax * by - ay * bx
    angle = math.atan2(across, along)
    rx, ry = place((angle, (0.0, 0.0)), (mx, my))
    return angle, (sx - rx, sy - ry)
