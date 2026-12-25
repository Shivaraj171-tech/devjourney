"""The depth camera above the table. Read only. Lengths in metres."""

W, H = 64, 48        # pixels
F = 60.0             # focal length in pixels
CX, CY = 32.0, 24.0  # the pixel straight ahead


def hit(ray, box):
    """How far out the ray (x, y, 1) meets the box, or None. A box is ((x0, x1), (y0, y1), (z0, z1))."""
    near, far = 0.0, float("inf")
    for r, (lo, hi) in zip(ray, box):
        if abs(r) < 1e-12:
            if not lo <= 0 <= hi:
                return None
            continue
        a, b = sorted((lo / r, hi / r))
        near, far = max(near, a), min(far, b)
    return near if near < far else None


def picture(boxes, table=1.0):
    """The depth picture: for every pixel, how far straight out the first thing is. The table is flat."""
    rows = []
    for v in range(H):
        row = []
        for u in range(W):
            ray = ((u - CX) / F, (v - CY) / F, 1.0)
            hits = [z for z in (hit(ray, box) for box in boxes) if z is not None]
            row.append(min(hits + [table]))
        rows.append(row)
    return rows
