"""The I in PID: a slow helper that learns the weight nobody told the model about.

    tau = kp e - kd qdot + g(q) + ki * (sum of e dt),      e = q_goal - q

As long as an error is left, the sum grows and pushes harder, until the error is gone.
The danger is a motor at its limit. It can't push harder, the error stays, and the sum keeps
growing without any effect ("windup"). So hold the sum while the motor is saturated and the
error asks for even more in the same direction.
"""
from ctrl.gains import pd_torque
from ctrl.loop import clip
from dyn.gravity import gravity_torques


def pid_controller(q_goal, kp, kd, ki, limits, dt):
    """A controller (t, q, qdot) -> torques within limits. It remembers one sum per joint."""
    total = [0.0] * len(q_goal)

    def controller(t, q, qdot):
        tau = []
        for j, g in enumerate(gravity_torques(q)):
            e = q_goal[j] - q[j]
            wanted = pd_torque(q[j], qdot[j], q_goal[j], kp[j], kd[j]) + g + ki[j] * total[j]
            given = clip(wanted, limits[j])
            stuck = wanted != given and e * wanted > 0
            if not stuck:
                total[j] += e * dt
            tau.append(given)
        return tau

    return controller
