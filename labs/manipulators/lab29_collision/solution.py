"""Lab 29 reference solution: capsule distances, arm clearance, and moves checked without gaps."""

from __future__ import annotations

import numpy as np

from labs.manipulators.lab06_dh_fk.solution import fk_dh_frames


def closest_on_segments(p1, q1, p2, q2):
    """(c1, c2): the closest points of the segments p1-q1 and p2-q2 (either may be a point)."""
    p1, q1, p2, q2 = (np.asarray(x, dtype=float) for x in (p1, q1, p2, q2))
    d1, d2, r = q1 - p1, q2 - p2, p1 - p2
    a, e, f = d1 @ d1, d2 @ d2, d2 @ r
    if a < 1e-14 and e < 1e-14:
        return p1, p2
    if a < 1e-14:
        return p1, p2 + np.clip(f / e, 0, 1) * d2
    c = d1 @ r
    if e < 1e-14:
        return p1 + np.clip(-c / a, 0, 1) * d1, p2
    b = d1 @ d2
    denom = a * e - b * b
    s = np.clip((b * f - c * e) / denom, 0, 1) if denom > 1e-12 * a * e else 0.0
    t = (b * s + f) / e
    if t < 0:
        t, s = 0.0, np.clip(-c / a, 0, 1)
    elif t > 1:
        t, s = 1.0, np.clip((b - c) / a, 0, 1)
    return p1 + s * d1, p2 + t * d2


def capsule_distance(cap1, cap2) -> float:
    """Signed gap between two capsules (a, b, r): negative when they overlap."""
    c1, c2 = closest_on_segments(cap1[0], cap1[1], cap2[0], cap2[1])
    return float(np.linalg.norm(c1 - c2) - cap1[2] - cap2[2])


def arm_capsules(dh, q, radii) -> list:
    """One capsule per link: (origin of DH frame i-1, origin of frame i, radii[i])."""
    p = [T[:3, 3] for T in fk_dh_frames(dh, q)]
    return [(p[i], p[i + 1], float(radii[i])) for i in range(len(radii))]


def clearance(dh, q, radii, obstacles, table_z: float, pairs) -> float:
    """Smallest gap over: every link and obstacle; links 2.. and the table; the given
    pairs of links (0-based)."""
    caps = arm_capsules(dh, q, radii)
    gaps = [capsule_distance(c, o) for c in caps for o in obstacles]
    gaps += [min(a[2], b[2]) - r - table_z for a, b, r in caps[1:]]
    gaps += [capsule_distance(caps[i], caps[j]) for i, j in pairs]
    return min(gaps)


def reach_bounds(dh) -> np.ndarray:
    """r[i]: no point of the arm is ever farther than this from the axis of joint i+1."""
    dh = np.asarray(dh, dtype=float)
    a, d = np.abs(dh[:, 0]), np.abs(dh[:, 2])
    return np.array([a[i] + sum(np.hypot(a[j], d[j]) for j in range(i + 1, len(dh))) for i in range(len(dh))])


def motion_bound(dq, reach) -> float:
    """No point of the arm moves farther than this when the joints change by dq."""
    return float(np.abs(np.asarray(dq, dtype=float)) @ reach)


def edge_free_sampled(q1, q2, gap, step: float) -> bool:
    """gap(q) > 0 at evenly spaced points, ends included, with no joint moving more than step between them."""
    q1, q2 = np.asarray(q1, dtype=float), np.asarray(q2, dtype=float)
    n = max(1, int(np.ceil(np.max(np.abs(q2 - q1)) / step)))
    return all(gap(q1 + (q2 - q1) * k / n) > 0 for k in range(n + 1))


def edge_free_certified(q1, q2, gap, reach, min_move: float = 1e-3) -> bool:
    """True only if the whole straight move is free. At the middle, the gap must be larger than the arm
    can move on the way to either end. If not, check each half. Give up (False) once a piece moves the
    arm less than min_move metres."""
    q1, q2 = np.asarray(q1, dtype=float), np.asarray(q2, dtype=float)
    mid = (q1 + q2) / 2
    g, half = gap(mid), motion_bound((q2 - q1) / 2, reach)
    if g <= 0:
        return False
    if g > half:
        return True
    if half < min_move:
        return False
    return edge_free_certified(q1, mid, gap, reach, min_move) and edge_free_certified(mid, q2, gap, reach, min_move)
