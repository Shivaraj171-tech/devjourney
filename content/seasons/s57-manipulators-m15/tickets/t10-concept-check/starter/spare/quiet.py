"""Joint speeds that leave the hand where it is."""
import math


def quiet(J):
    """Three joint speeds of total size 1 that don't move the hand. All 0 if there is no such single direction."""
    (a, b, c), (d, e, f) = J
    still = [b * f - c * e, c * d - a * f, a * e - b * d]
    size = math.hypot(*still)
    return [s / size for s in still] if size > 1e-12 else [0.0, 0.0, 0.0]
