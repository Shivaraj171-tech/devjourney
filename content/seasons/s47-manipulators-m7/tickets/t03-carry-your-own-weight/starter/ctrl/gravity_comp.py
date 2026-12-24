"""PD with gravity compensation: let the model carry the weight, and the springs do the moving.

    tau = kp (q_goal - q) - kd qdot + g(q)

g(q) is the holding torque in the pose the arm is in NOW, so it has to be asked for at every
tick. With kp = 0 what is left is "float mode": the arm stays wherever a hand puts it.
"""
from ctrl.gains import pd_torque
from dyn.gravity import gravity_torques


def hold_controller(q_goal, kp, kd, q_start):
    """A controller (t, q, qdot) -> torques for a move from q_start to q_goal."""
    hold = gravity_torques(q_start)

    def controller(t, q, qdot):
        return [pd_torque(x, v, goal, p, d) + g for x, v, goal, p, d, g in zip(q, qdot, q_goal, kp, kd, hold)]

    return controller
