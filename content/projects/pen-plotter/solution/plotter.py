"""Plan a square for the pen, one point per tick."""
import arm


def share(t, T):
    s = min(max(t / T, 0), 1)
    return 3 * s**2 - 2 * s**3


def side(a, b, T, dt):
    points = []
    for k in range(round(T / dt) + 1):
        done = share(k * dt, T)
        points.append((a[0] + done * (b[0] - a[0]), a[1] + done * (b[1] - a[1])))
    return points


def square(corner, size, T, dt):
    x, y = corner
    corners = [(x, y), (x + size, y), (x + size, y + size), (x, y + size), (x, y)]
    points = [corners[0]]
    for a, b in zip(corners, corners[1:]):
        points += side(a, b, T, dt)[1:]
    return points


def joint_plan(points):
    return [arm.inverse(x, y) for x, y in points]
