"""One simulated joint. Read only. The load is a secret between this file and the checks."""
import math

MASS = 3.0          # the empty arm, kg
LENGTH = 0.5        # m, with its weight in the middle
G = 9.81
MAX_TORQUE = 40.0   # N m
FRICTION = 0.4      # N m per rad/s


def run(controller, load, seconds, dt):
    """Start hanging at -30°, ask the controller for a torque every dt seconds, and
    return a list of (time, angle). `load` is a weight in the gripper, in kg."""
    q, speed = math.radians(-30), 0.0
    inertia = MASS * LENGTH**2 / 3 + load * LENGTH**2
    out = [(0.0, q)]
    for k in range(round(seconds / dt)):
        torque = max(-MAX_TORQUE, min(MAX_TORQUE, controller.torque(q, speed)))
        gravity = (MASS * LENGTH / 2 + load * LENGTH) * G * math.cos(q)
        speed += (torque - gravity - FRICTION * speed) / inertia * dt
        q += speed * dt
        out.append(((k + 1) * dt, q))
    return out
