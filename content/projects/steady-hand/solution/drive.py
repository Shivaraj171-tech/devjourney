"""Drive the hand of a two-link arm at a wanted speed."""
import math

L1, L2 = 0.5, 0.4  # link lengths in metres


def jacobian(q1, q2):
    s1, c1 = math.sin(q1), math.cos(q1)
    s12, c12 = math.sin(q1 + q2), math.cos(q1 + q2)
    return [
        [-L1 * s1 - L2 * s12, -L2 * s12],
        [L1 * c1 + L2 * c12, L2 * c12],
    ]


def joint_speeds(q1, q2, vx, vy):
    (a, b), (c, d) = jacobian(q1, q2)
    det = a * d - b * c
    if abs(det) < 0.01:
        return None
    return (d * vx - b * vy) / det, (-c * vx + a * vy) / det


def torques(q1, q2, fx, fy):
    (a, b), (c, d) = jacobian(q1, q2)
    return a * fx + c * fy, b * fx + d * fy


def follow(q1, q2, vx, vy, seconds, dt):
    path = [(q1, q2)]
    for _ in range(round(seconds / dt)):
        speeds = joint_speeds(q1, q2, vx, vy)
        if speeds is None:
            break
        q1 += speeds[0] * dt
        q2 += speeds[1] * dt
        path.append((q1, q2))
    return path
