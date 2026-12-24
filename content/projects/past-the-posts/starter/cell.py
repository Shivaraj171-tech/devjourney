"""The cell: a two-link arm among round posts, and a referee. Read only."""
import math

DT = 0.02           # seconds per tick
MAX_SPEED = 2.0     # rad/s, each joint
MAX_ACCEL = 20.0    # rad/s^2, each joint
HALF_WIDTH = 0.04   # metres, half the thickness of a link
LOW, HIGH = (0.0, -2.0), (math.pi, 2.0)  # the joints' limits, radians


def joints(q1, q2):
    """Shoulder, elbow and hand. The links are 0.5 m and 0.4 m."""
    elbow = (0.5 * math.cos(q1), 0.5 * math.sin(q1))
    return (0.0, 0.0), elbow, (elbow[0] + 0.4 * math.cos(q1 + q2), elbow[1] + 0.4 * math.sin(q1 + q2))


def referee(ticks, start, goal, posts):
    """ticks: a list of (q1, q2), one per DT. Returns what went wrong first, or None."""
    if math.dist(ticks[0], start) > 1e-6 or math.dist(ticks[-1], goal) > 1e-6:
        return "The move has to begin at start and end at goal."
    before = (0.0, 0.0)
    for k, q in enumerate(ticks):
        when = f"At {k * DT:.2f} s: "
        if any(v < lo - 1e-9 or v > hi + 1e-9 for v, lo, hi in zip(q, LOW, HIGH)):
            return when + "a joint passed its limit."
        for x, y, r in posts:
            for a, b in zip(joints(*q), joints(*q)[1:]):
                # Twenty points along the link: close enough for a referee.
                if any(math.dist((x, y), (a[0] + s / 20 * (b[0] - a[0]), a[1] + s / 20 * (b[1] - a[1]))) < r + HALF_WIDTH for s in range(21)):
                    return when + f"the arm touched the post at ({x}, {y})."
        after = ticks[k + 1] if k + 1 < len(ticks) else q
        speed = tuple((v - u) / DT for u, v in zip(q, after))
        if max(map(abs, speed)) > MAX_SPEED * 1.001:
            return when + f"a joint moved at {max(map(abs, speed)):.2f} rad/s."
        if max(abs(v - u) for u, v in zip(before, speed)) / DT > MAX_ACCEL * 1.001:
            return when + "a joint changed its speed too suddenly."
        before = speed
    return None
