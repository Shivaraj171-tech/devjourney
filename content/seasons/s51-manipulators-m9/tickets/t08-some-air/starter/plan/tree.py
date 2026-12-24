"""RRT: a random tree that feels its way through the poses."""
import math
import random

from plan.edge import between, move_is_free

BRANCH = 0.25  # radians, the longest branch
LIMITS = ((0.0, math.pi), (-2.0, 2.0))  # shoulder and elbow, radians


def grow(tree, dart, posts):
    """Grow the tree by one branch towards the dart.

    tree: a dictionary {pose: parent pose}. Returns the new pose, or None if the branch is blocked.
    """
    near = min(tree, key=lambda q: math.dist(q, dart))
    far = math.dist(near, dart)
    if far == 0:
        return None
    new = between(near, dart, min(1.0, BRANCH / far))
    if new in tree or not move_is_free(near, new, posts):
        return None
    tree[new] = near
    return new


def plan(start, goal, posts, seed=0, darts=4000):
    """Poses from start to goal, or None. Also returns the tree."""
    rng = random.Random(seed)
    tree = {start: None}
    for _ in range(darts):
        dart = goal if rng.random() < 0.1 else tuple(rng.uniform(lo, hi) for lo, hi in LIMITS)
        new = grow(tree, dart, posts)
        if new is not None and math.dist(new, goal) < 1e-9:
            way = [new]
            while tree[way[-1]] is not None:
                way.append(tree[way[-1]])
            return way[::-1], tree
    return None, tree
