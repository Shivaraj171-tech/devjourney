"""A wish: keep the second elbow away from a post."""
import math

from spare.arm import jacobian, joints


def keep_clear(q, post, near=0.25, push=4.0):
    """Joint speeds that push the second elbow away from the post, the closer the harder. All 0 beyond `near`."""
    ex, ey = joints(q)[2]
    dx, dy = ex - post[0], ey - post[1]
    gap = math.hypot(dx, dy)
    if gap >= near or gap == 0:
        return [0.0, 0.0, 0.0]
    vx, vy = (push * (near - gap) * d / gap for d in (dx, dy))
    x, y = jacobian(q, 2)
    return [a * vx + b * vy for a, b in zip(x, y)]
