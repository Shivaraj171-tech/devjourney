from real.arm import JOINTS, URDF
from real.urdf import read_joints


def joint(name):
    found = {j["name"]: j for j in read_joints(URDF)}
    assert name in found, f"{name} is in the file, your code found {list(found)}"
    return found[name]


def test_every_joint_in_order():
    got = [j["name"] for j in read_joints(URDF)]
    assert got == [*JOINTS, "camera_joint"], f"got {got}"


def test_who_holds_whom():
    j = joint("elbow_joint")
    assert (j["type"], j["parent"], j["child"]) == ("revolute", "upper_arm_link", "forearm_link")


def test_where_it_sits():
    assert joint("wrist_1_joint")["xyz"] == [-0.3922, 0.0, 0.1333]
    assert joint("wrist_2_joint")["rpy"] == [1.570796327, 0.0, 0.0]


def test_what_is_left_out_is_zero():
    assert joint("elbow_joint")["rpy"] == [0.0, 0.0, 0.0], "no rpy in the file means no turn"
    assert joint("shoulder_lift_joint")["xyz"] == [0.0, 0.0, 0.0], "no xyz in the file means no shift"


def test_limits():
    assert joint("elbow_joint")["limit"] == {"lower": -3.1416, "upper": 3.1416, "velocity": 3.1416}


def test_the_camera_has_almost_nothing():
    j = joint("camera_joint")
    assert j["type"] == "fixed" and j["limit"] is None
    assert j["xyz"] == [0.0, 0.0, 0.0] and j["axis"] == [1.0, 0.0, 0.0], "with nothing in the file, the defaults count"
