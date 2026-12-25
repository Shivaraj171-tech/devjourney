"""The table under the depth camera. Read only. Lengths in metres."""
import math
import random

W, H = 80, 60        # pixels
F = 80.0             # focal length in pixels
CX, CY = 40.0, 30.0  # the pixel straight ahead
TABLE = 0.9          # how far the table is below the lens
LOW = 0.015          # lower than this above the table isn't a box
GAP = 0.06           # points of one box are at most this far apart
FEW = 12             # fewer points than this aren't a box


def _hit(ray, box):
    """How far out the ray meets a box (x, y, long, wide, height, angle), or None."""
    x, y, long, wide, height, angle = box
    c, s = math.cos(angle), math.sin(angle)
    start = (-x * c - y * s, x * s - y * c, 0.0)
    way = (ray[0] * c + ray[1] * s, -ray[0] * s + ray[1] * c, 1.0)
    near, far = 0.0, math.inf
    for p, d, lo, hi in zip(start, way, (-long / 2, -wide / 2, TABLE - height), (long / 2, wide / 2, TABLE)):
        if abs(d) < 1e-12:
            if not lo <= p <= hi:
                return None
            continue
        a, b = sorted(((lo - p) / d, (hi - p) / d))
        near, far = max(near, a), min(far, b)
    return near if near < far else None


def picture(boxes, seed=1):
    """The depth picture of the table with these boxes: rows of metres, 0 where the camera has no answer."""
    rng = random.Random(seed)
    clean = []
    for v in range(H):
        rays = [((u - CX) / F, (v - CY) / F) for u in range(W)]
        clean.append([min([z for z in (_hit(ray, box) for box in boxes) if z is not None] + [TABLE]) for ray in rays])
    seen = []
    for v in range(H):
        row = []
        for u in range(W):
            z, beside = clean[v][u], clean[v][min(u + 1, W - 1)]
            if abs(z - beside) > 0.02 and rng.random() < 0.4:
                z = rng.uniform(min(z, beside), max(z, beside))  # half box, half table
            row.append(0.0 if rng.random() < 0.03 else z + rng.gauss(0, 0.001))
        seen.append(row)
    return seen
