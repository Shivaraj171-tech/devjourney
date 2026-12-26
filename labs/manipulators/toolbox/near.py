"""The rig of labs 39 and 40: a torque-controlled UR5e in MuJoCo, somebody who pushes it, and a springy hand in its way."""

from __future__ import annotations

import numpy as np

from labs.manipulators.toolbox.robots import UR5E_DH, UR5E_LINKS

Q_FROM = np.array([-0.5, -1.0, 1.4, -1.9, -1.57, 0.0])
Q_TO = np.array([0.6, -1.3, 1.7, -1.9, -1.57, 0.4])
WN = np.array([20.0, 20, 20, 30, 30, 30])          # computed torque: critically damped, [1/s]
N_JOINTS = 6


def arm_model(load: float = 0.0, timestep: float = 0.001):
    """The UR5e with torque motors. load: kilograms held at the hand, 5 cm in front of the flange."""
    import mujoco
    from labs.manipulators.toolbox.models import dh_arm_mjcf, with_motors

    xml = with_motors(dh_arm_mjcf(UR5E_DH, UR5E_LINKS, timestep=timestep, integrator="implicitfast"), N_JOINTS)
    if load > 0:
        # the flange frame is DH frame 6, whose z axis is the axis of joint 6
        site = xml.index('<site name="ee"')
        pos = np.array([0.0, 0.0, UR5E_DH[5, 2] + 0.05])
        box = (f'<body name="load" pos="{pos[0]} {pos[1]} {pos[2]}"><inertial pos="0 0 0" mass="{load}" '
               f'diaginertia="{0.0004 * load} {0.0004 * load} {0.0004 * load}"/></body>\n')
        xml = xml[:site] + box + xml[site:]
    return mujoco.MjModel.from_xml_string(xml)


def hand_jacobian(model, data) -> np.ndarray:
    """[Jv; Jw] of the hand in the pose that data holds now."""
    import mujoco

    jacp, jacr = np.zeros((3, model.nv)), np.zeros((3, model.nv))
    mujoco.mj_jacSite(model, data, jacp, jacr, model.site("ee").id)
    return np.vstack([jacp, jacr])


def pusher(force, start: float, stop: float):
    """before_step for run_mujoco_control: somebody pushes the hand with `force` [N] from start to stop [s]."""
    def before_step(model, data, t):
        data.qfrc_applied[:] = hand_jacobian(model, data)[:3].T @ np.asarray(force, dtype=float) if start <= t < stop else 0.0
    return before_step


class Bystander:
    """before_step for run_mujoco_control: a soft body part in the hand's way. Beyond `place` along `direction`
    it pushes back like a spring [N/m]. Afterwards `log` holds (time, force) for every step."""

    def __init__(self, place, direction, spring: float = 10_000.0):
        self.u = np.asarray(direction, dtype=float) / np.linalg.norm(direction)
        self.start, self.spring, self.log = float(np.asarray(place) @ self.u), spring, []

    def __call__(self, model, data, t):
        force = self.spring * max(0.0, float(data.site("ee").xpos @ self.u) - self.start)
        self.log.append((t, force))
        data.qfrc_applied[:] = -hand_jacobian(model, data)[:3].T @ self.u * force


def bump(q, direction, speed: float, spring: float) -> float:
    """The hand of a floating arm (gravity held, motors otherwise soft) moves with `speed` along `direction` into
    a clamped springy body part. Returns the largest force on it [N]."""
    import mujoco

    model = arm_model(timestep=0.0002)
    data = mujoco.MjData(model)
    data.qpos[:] = q
    mujoco.mj_forward(model, data)
    u = np.asarray(direction, dtype=float) / np.linalg.norm(direction)
    J, M = hand_jacobian(model, data), np.zeros((model.nv, model.nv))
    mujoco.mj_fullM(model, data, M)
    back = np.linalg.solve(M, J[:3].T @ u)           # the joint speeds that a knock along u gives
    data.qvel[:] = back * speed / (u @ J[:3] @ back)
    start, most = data.site("ee").xpos @ u, 0.0
    for _ in range(1500):
        mujoco.mj_forward(model, data)
        force = spring * max(0.0, data.site("ee").xpos @ u - start)
        most = max(most, force)
        data.qfrc_applied[:] = -hand_jacobian(model, data)[:3].T @ u * force
        data.ctrl[:] = data.qfrc_bias
        mujoco.mj_step(model, data)
    return float(most)
