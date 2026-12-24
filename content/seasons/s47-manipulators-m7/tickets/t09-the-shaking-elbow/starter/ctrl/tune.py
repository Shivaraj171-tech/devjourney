"""One set of numbers for the whole arm: how to turn wn into gains for each joint.

A digital controller holds its torque for one tick of dt seconds. In that time the damper takes
kd dt / J off the joint's speed, as a share. Well below 1 that is braking. Near 1 it stops the
joint dead in one tick, beyond that it throws it back the other way, and the joint shakes.
So kd has to fit the joint's inertia J, and the light joints decide what is allowed.
"""
from ctrl.gains import pd_gains, pd_torque
from dyn.terms import gravity, mass_matrix


def joint_gains(arm, q, wn):
    """(kp, kd), one pair of lists, critically damped, for the inertia each joint has in pose q."""
    M = mass_matrix(arm, q)
    J = max(M[j][j] for j in range(len(q)))
    pairs = [pd_gains(J, wn, 1.0)] * len(q)
    return [p for p, _ in pairs], [d for _, d in pairs]


def brake_share(arm, q, kd, dt):
    """kd dt / J for each joint: the share of its speed the damper takes in one tick."""
    M = mass_matrix(arm, q)
    return [d * dt / M[j][j] for j, d in enumerate(kd)]


def arm_controller(arm, q_goal, wn):
    """PD + gravity compensation for any arm, with one wn for all joints."""
    kp, kd = joint_gains(arm, q_goal, wn)

    def controller(t, q, qdot):
        return [pd_torque(x, v, goal, p, d) + g for x, v, goal, p, d, g in zip(q, qdot, q_goal, kp, kd, gravity(arm, q))]

    return controller
