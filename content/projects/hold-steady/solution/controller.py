"""A joint controller: spring, brake, gravity model and a careful sum."""
import math

import joint

P, D, I = 150.0, 15.0, 150.0


class Controller:
    def __init__(self, goal, dt):
        self.goal = goal
        self.dt = dt
        self.total = 0.0

    def torque(self, q, speed):
        error = self.goal - q
        gravity = joint.MASS * joint.G * joint.LENGTH / 2 * math.cos(q)
        wanted = P * error - D * speed + I * self.total + gravity
        limited = max(-joint.MAX_TORQUE, min(joint.MAX_TORQUE, wanted))
        if limited == wanted:
            self.total += error * self.dt
        return limited
