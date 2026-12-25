import numpy as np
import pytest

from labs.manipulators.toolbox import UR5E_DH, fk_dh, fk_space, rot_x, rot_z
from labs.manipulators.toolbox.sim import mujoco_available
from labs.manipulators.toolbox.urdf import ARM_JOINTS, UR5E_URDF

needs_mujoco = pytest.mark.skipif(not mujoco_available(), reason="optional: needs mujoco")

SMALL = """<robot name="small">
  <joint name="b" type="prismatic"><parent link="one"/><child link="two"/>
    <origin xyz="0 0 0.5"/><axis xyz="0 0 -2"/><limit lower="0" upper="0.3" velocity="0.2" effort="5"/></joint>
  <joint name="a" type="continuous"><parent link="base"/><child link="one"/><origin rpy="0 0 1.5707963267948966" xyz="1 0 0"/></joint>
  <joint name="other" type="fixed"><parent link="base"/><child link="lamp"/></joint>
</robot>"""


def test_rpy_matrix(impl):
    np.testing.assert_allclose(impl.rpy_matrix([np.pi / 2, 0, np.pi / 2]), rot_z(np.pi / 2) @ rot_x(np.pi / 2), atol=1e-12,
                               err_msg="fixed axes: roll first, yaw last, so Rz is on the left")


def test_parse_joints(impl):
    j = impl.parse_joints(SMALL)
    assert set(j) == {"a", "b", "other"}
    assert (j["b"]["type"], j["b"]["parent"], j["b"]["child"]) == ("prismatic", "one", "two")
    np.testing.assert_allclose(j["b"]["axis"], [0, 0, -1], err_msg="make the axis a unit vector")
    np.testing.assert_allclose(j["b"]["origin"][:3, 3], [0, 0, 0.5])
    assert (j["b"]["lower"], j["b"]["upper"], j["b"]["velocity"]) == (0.0, 0.3, 0.2)
    np.testing.assert_allclose(j["a"]["axis"], [1, 0, 0], err_msg="URDF's default axis is x")
    assert j["a"]["lower"] == -np.inf and j["a"]["upper"] == np.inf
    np.testing.assert_allclose(j["other"]["origin"], np.eye(4), err_msg="no origin: the same frame as the parent")


def test_chain_to(impl):
    j = impl.parse_joints(SMALL)
    assert impl.chain_to(j, "base", "two") == ["a", "b"], "from base to tip, not in the order of the file"
    with pytest.raises(ValueError):
        impl.chain_to(j, "one", "lamp")
    arm = impl.chain_to(impl.parse_joints(UR5E_URDF), "world_link", "left_finger")
    assert arm == ["stand_joint", *ARM_JOINTS, "gripper_joint", "left_finger_joint"]


def test_joint_motion_and_fk(impl):
    j = impl.parse_joints(SMALL)
    T = impl.joint_motion(j["a"], np.pi / 2)
    np.testing.assert_allclose(T[:3, :3], rot_x(np.pi / 2), atol=1e-12)
    np.testing.assert_allclose(impl.joint_motion(j["b"], 0.2)[:3, 3], [0, 0, -0.2])
    np.testing.assert_allclose(impl.joint_motion(j["other"], 5.0), np.eye(4), err_msg="a fixed joint never moves")
    with pytest.raises(ValueError):
        impl.joint_motion({**j["a"], "type": "ball"}, 0.1)
    got = impl.fk_urdf(j, ["a", "b"], {"a": np.pi / 2, "b": 0.2})
    np.testing.assert_allclose(got[:3, 3], [1.3, 0, 0], atol=1e-12, err_msg="origin first, then the joint's motion")
    np.testing.assert_allclose(impl.fk_urdf(j, ["a", "b"], {})[:3, 3], [1, 0, 0.5], atol=1e-12, err_msg="a joint without a value is at 0")


def test_same_arm_as_the_dh_table(impl, rng):
    j = impl.parse_joints(UR5E_URDF)
    chain = impl.chain_to(j, "base_link", "wrist_3_link")
    for q in rng.uniform(-np.pi, np.pi, (30, 6)):
        np.testing.assert_allclose(impl.fk_urdf(j, chain, dict(zip(ARM_JOINTS, q))), fk_dh(UR5E_DH, q), atol=1e-12)


def test_screws_from_urdf(impl, rng):
    j = impl.parse_joints(UR5E_URDF)
    for tip in ("tool", "left_finger"):
        chain = impl.chain_to(j, "world_link", tip)
        M, S, names = impl.screws_from_urdf(j, chain)
        assert names == [n for n in chain if j[n]["type"] != "fixed"] and S.shape == (6, len(names))
        for _ in range(10):
            q = rng.uniform(-1, 1, len(names))
            np.testing.assert_allclose(fk_space(M, S, q), impl.fk_urdf(j, chain, dict(zip(names, q))), atol=1e-12)


@needs_mujoco
def test_mujoco_reads_the_same_arm(impl, rng):
    import mujoco
    model = mujoco.MjModel.from_xml_string(UR5E_URDF)
    data = mujoco.MjData(model)
    j = impl.parse_joints(UR5E_URDF)
    for _ in range(20):
        pos = {n: rng.uniform(0, 0.04) if "finger" in n else rng.uniform(-3, 3) for n in [*ARM_JOINTS, "left_finger_joint", "right_finger_joint"]}
        for n, v in pos.items():
            data.joint(n).qpos = v
        mujoco.mj_kinematics(model, data)
        for link in ("forearm_link", "tool", "left_finger", "right_finger"):
            T = impl.fk_urdf(j, impl.chain_to(j, "world_link", link), pos)
            np.testing.assert_allclose(T[:3, 3], data.body(link).xpos, atol=1e-9, err_msg=link)
            np.testing.assert_allclose(T[:3, :3].ravel(), data.body(link).xmat, atol=1e-9, err_msg=link)


def test_in_order_and_limits(impl):
    driver = ["elbow_joint", "shoulder_lift_joint", "shoulder_pan_joint", "wrist_1_joint", "wrist_2_joint", "wrist_3_joint", "left_finger_joint"]
    np.testing.assert_allclose(impl.in_order(driver, [3, 2, 1, 4, 5, 6, 9], ARM_JOINTS), [1, 2, 3, 4, 5, 6],
                               err_msg="match by name: this driver sends the elbow first")
    with pytest.raises(KeyError):
        impl.in_order(["elbow_joint"], [1.0], ARM_JOINTS)
    j = impl.parse_joints(UR5E_URDF)
    assert impl.outside_limits(j, {"wrist_1_joint": -7.0, "elbow_joint": 3.5, "shoulder_pan_joint": 6.0}) == ["elbow_joint", "wrist_1_joint"]
