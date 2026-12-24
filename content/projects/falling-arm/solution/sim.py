"""A simulator for a one-link arm."""
import math

M = 2.0   # the rod's mass, kg
L = 0.6   # its length, m
G = 9.81  # gravity, m/s^2
INERTIA = M * L**2 / 3


def gravity_torque(q):
    return M * G * (L / 2) * math.cos(q)


def acceleration(q, speed, torque, friction):
    return (torque - friction * speed - gravity_torque(q)) / INERTIA


def simulate(q, speed, motor, seconds, dt, friction):
    out = [(0.0, q, speed)]
    for k in range(round(seconds / dt)):
        torque = motor(k * dt, q, speed)
        speed += acceleration(q, speed, torque, friction) * dt
        q += speed * dt
        out.append(((k + 1) * dt, q, speed))
    return out
