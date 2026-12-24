from lab import viz

from real.arm import JOINTS
from real.msgs import JointState
from real.state import in_order

POSE = [0.0, -2.2, 1.6, -0.9, -1.57, 0.0]


def message(names, extra=()):
    angle = {**dict(zip(JOINTS, POSE)), "finger_joint": 0.04}
    return JointState(12.5, list(names), [angle[n] for n in names])


def test_from_base_to_hand():
    assert in_order(message(JOINTS)) == POSE


def test_sorted_by_the_alphabet():
    got = in_order(message(sorted(JOINTS)))
    viz.arm([(-POSE[1], -POSE[2]), (-got[1], -got[2])], (0.425, 0.392), title="The arm from the side",
            caption="First the arm itself, then what your code makes of its message")
    assert got == POSE, f"the elbow is at {POSE[2]}, but your code puts {got[2]} there"


def test_with_a_gripper_in_between():
    got = in_order(message(sorted([*JOINTS, "finger_joint"])))
    assert len(got) == 6, f"the arm has 6 joints, got {len(got)} numbers"
    assert got == POSE, "the gripper's number has slipped in between the arm's"
