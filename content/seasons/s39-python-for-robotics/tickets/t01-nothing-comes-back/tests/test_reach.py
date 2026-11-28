from lab import viz

from armlog.arm import FOREARM, UPPER_ARM, can_reach, max_reach

# Three boxes on the packing table: (x, y) in metres, and how far each is from the shoulder.
BOXES = [((1.5, 0.0), 1.5, "box #12"), ((0.0, 1.8), 1.8, "box #13"), ((-1.9, 0.6), 1.99, "box #14")]


def show():
    marks = []
    for (x, y), distance, label in BOXES:
        marks.append((x, y, f"{label}, {distance} m"))
    viz.arm([[0.0, 0.0]], (UPPER_ARM, FOREARM), name="reach", title="Grabby and three boxes", marks=marks,
            caption="The shaded ring is everywhere the gripper can get to. Its outer edge is 1.8 m from the shoulder.")


def test_max_reach_hands_back_a_number():
    show()
    got = max_reach()
    assert got is not None, "max_reach() gave back None, so the code that calls it has nothing to compare with"
    assert abs(got - 1.8) < 1e-9, f"a straight arm reaches 1.0 + 0.8 = 1.8 m, max_reach() gave back {got}"


def test_box_inside_the_ring_is_reachable():
    assert can_reach(1.5) is True, "box #12 is 1.5 m away: Grabby reaches 1.8 m, so it should be reachable"


def test_box_at_full_stretch_is_reachable():
    assert can_reach(1.8) is True, "box #13 is exactly 1.8 m away: the gripper gets there with the arm straight"


def test_box_beyond_the_ring_is_not():
    assert can_reach(1.99) is False, "box #14 is 1.99 m away, past the 1.8 m ring: can_reach should say False"
