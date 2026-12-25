"""Fit a drawing when nobody says which point belongs to which."""
import math

from cloud.fit import fit, place


def partners(drawing, seen, pose):
    """For each seen point, the point of the drawing that lies nearest to it in this pose."""
    laid = [(place(pose, p), p) for p in drawing]
    return [min(laid, key=lambda pair: math.dist(pair[0], s))[1] for s in seen]


def miss(drawing, seen, pose):
    """How far a seen point is from the drawing, on average."""
    pairs = zip(partners(drawing, seen, pose), seen)
    return sum(math.dist(place(pose, p), s) for p, s in pairs) / len(seen)


def settle(drawing, seen, pose, rounds=20):
    """The pose after some rounds, from a rough guess."""
    for _ in range(rounds):
        pairs = partners(drawing, seen, pose)
        pose = fit(pairs, seen)
    return pose
