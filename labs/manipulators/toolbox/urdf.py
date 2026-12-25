"""A UR5e as a URDF file, for lab 33, and a pretend robot driver, for lab 34.

The joint origins, limits and names are those of Universal Robots' ROS 2 description (the source is in
robots.py; its yaml files have the numbers). The gripper, the stand and all masses are ours, only
so that the file has a branch, a sliding joint and something for MuJoCo to weigh.
"""

from __future__ import annotations

import numpy as np

ARM_JOINTS = ("shoulder_pan_joint", "shoulder_lift_joint", "elbow_joint", "wrist_1_joint", "wrist_2_joint", "wrist_3_joint")

_LINKS = ("world_link", "base_link", "shoulder_link", "upper_arm_link", "forearm_link", "wrist_1_link", "wrist_2_link",
          "wrist_3_link", "gripper_link", "left_finger", "right_finger", "tool")


def _joint(name, kind, parent, child, origin="", axis="", limit="") -> str:
    parts = [f'<parent link="{parent}"/>', f'<child link="{child}"/>']
    parts += [f"<{t}/>" for t in (origin and f"origin {origin}", axis and f'axis xyz="{axis}"', limit and f"limit {limit}") if t]
    return f'  <joint name="{name}" type="{kind}">\n    ' + "\n    ".join(parts) + "\n  </joint>"


def _limit(lo, hi, v, e) -> str:
    return f'lower="{lo}" upper="{hi}" velocity="{v}" effort="{e}"'


_FULL, _HALF, _PI2 = 6.283185307179586, 3.141592653589793, 1.5707963267948966
_BIG, _SMALL = _limit(-_FULL, _FULL, _HALF, 150), _limit(-_FULL, _FULL, _HALF, 28)
UR5E_URDF = "\n".join([
    '<robot name="ur5e_with_gripper">',
    '  <mujoco><compiler fusestatic="false" discardvisual="false"/></mujoco>',
    *(f'  <link name="{n}"><inertial><mass value="1"/><inertia ixx="0.01" iyy="0.01" izz="0.01" ixy="0" ixz="0" iyz="0"/></inertial></link>'
      for n in _LINKS),
    # Not in order from the base to the hand, as in many real files.
    _joint("tool_joint", "fixed", "gripper_link", "tool", 'xyz="0 0 0.12"'),
    _joint("left_finger_joint", "prismatic", "gripper_link", "left_finger", 'xyz="0 0.01 0.09"', "0 1 0", _limit(0, 0.04, 0.1, 50)),
    _joint("right_finger_joint", "prismatic", "gripper_link", "right_finger", 'xyz="0 -0.01 0.09" rpy="0 0 3.141592653589793"', "0 1 0", _limit(0, 0.04, 0.1, 50)),
    _joint("stand_joint", "fixed", "world_link", "base_link", 'xyz="0.2 -0.1 0.8" rpy="0 0 0.5"'),
    _joint("elbow_joint", "revolute", "upper_arm_link", "forearm_link", 'xyz="-0.425 0 0"', "0 0 1", _limit(-_HALF, _HALF, _HALF, 150)),
    _joint("shoulder_lift_joint", "revolute", "shoulder_link", "upper_arm_link", f'rpy="{_PI2} 0 0"', "0 0 1", _BIG),
    _joint("shoulder_pan_joint", "revolute", "base_link", "shoulder_link", 'xyz="0 0 0.1625"', "0 0 1", _BIG),
    _joint("wrist_1_joint", "revolute", "forearm_link", "wrist_1_link", 'xyz="-0.3922 0 0.1333"', "0 0 1", _SMALL),
    _joint("wrist_2_joint", "revolute", "wrist_1_link", "wrist_2_link", f'xyz="0 -0.0997 0" rpy="{_PI2} 0 0"', "0 0 1", _SMALL),
    _joint("wrist_3_joint", "revolute", "wrist_2_link", "wrist_3_link", f'xyz="0 0.0996 0" rpy="{_PI2} {_HALF} {_HALF}"', "0 0 1", _SMALL),
    _joint("gripper_joint", "fixed", "wrist_3_link", "gripper_link"),
    "</robot>",
])


class PretendDriver:
    """A MuJoCo UR5e behind the kind of interface a robot driver has: named joint states with a time
    stamp, and position commands. The names come in the driver's own order, not from base to hand.

    wall:       a wall stands in the arm's way.
    freeze_at:  from this time on the state never changes again, stamp included (a pulled network cable).
    """

    names = ("elbow_joint", "shoulder_lift_joint", "shoulder_pan_joint", "wrist_1_joint", "wrist_2_joint", "wrist_3_joint")

    def __init__(self, q0, wall: bool = False, freeze_at: float = np.inf):
        import mujoco
        from labs.manipulators.toolbox.scene import scene_mjcf

        xml = scene_mjcf(obstacles=[]).replace('damping="100"', 'damping="30"')
        if wall:
            xml = xml.replace("  <worldbody>", '  <worldbody>\n    <geom name="wall" type="box" size="0.02 0.4 0.5" '
                              'pos="-0.45 -0.45 0.5" euler="0 0 0.8" contype="2" conaffinity="2"/>', 1)
            for i in (3, 4, 5, 6):
                a = xml.index(f'<geom name="link{i}"')
                b = xml.index("/>", a)
                xml = xml[:a] + xml[a:b].replace('contype="0" conaffinity="0"', 'contype="2" conaffinity="2"') + xml[b:]
        for i, tau in enumerate((150, 150, 150, 28, 28, 28)):
            xml = xml.replace(f'joint="j{i + 1}" kp="5000"', f'joint="j{i + 1}" kp="5000" forcerange="-{tau} {tau}"')
        self._mj, self.model = mujoco, mujoco.MjModel.from_xml_string(xml)
        self.data = mujoco.MjData(self.model)
        self.data.qpos[:] = self.data.ctrl[:] = q0
        mujoco.mj_forward(self.model, self.data)
        self.freeze_at, self._last = freeze_at, None
        self.wall_impulse = 0.0  # how long and how hard the arm pressed on the wall [N s]

    @property
    def now(self) -> float:
        return float(self.data.time)

    def joint_state(self) -> dict:
        """{"stamp": seconds, "name": [...], "position": [...]}"""
        if self._last is None or self.now < self.freeze_at:
            by_name = dict(zip(ARM_JOINTS, self.data.qpos))
            self._last = {"stamp": self.now, "name": list(self.names), "position": [float(by_name[n]) for n in self.names]}
        return self._last

    def command(self, positions: dict) -> None:
        """New goal for the position servos: {joint name: angle}."""
        self.data.ctrl[:] = [positions[n] for n in ARM_JOINTS]

    def step(self, dt: float) -> None:
        for _ in range(int(round(dt / self.model.opt.timestep))):
            self._mj.mj_step(self.model, self.data)
            force = np.zeros(6)
            for c in range(self.data.ncon):
                self._mj.mj_contactForce(self.model, self.data, c, force)
                self.wall_impulse += float(np.linalg.norm(force[:3])) * self.model.opt.timestep
