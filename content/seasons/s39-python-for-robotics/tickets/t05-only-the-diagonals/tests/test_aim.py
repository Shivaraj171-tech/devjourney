import math

from lab import viz

from armlog.aim import at_target, box_position, heading


def close(a, b, tolerance=1e-6):
    return abs(a - b) <= tolerance


def show(name, bearing_deg, distance):
    """Sweep a one-link arm from 0 to the heading your code gives, with the box drawn where it really is."""
    x, y = box_position(bearing_deg, distance)
    aim = heading(x, y)
    frames = [[math.radians(aim * i / 20)] for i in range(21)]
    viz.arm(frames, (distance,), name=name, title=f"{name}: box at {bearing_deg} degrees, heading() says {aim:.0f}",
            target=(x, y), caption="The dot is the box. The arm turns to the angle heading() gives.")


def test_box_on_the_diagonal():
    assert close(heading(1.0, 1.0), 45.0), f"(1, 1) is at 45 degrees, got {heading(1.0, 1.0):.1f}"


def test_box_dead_ahead_along_x():
    show("box #57", 0, 1.2)
    got = heading(1.2, 0.0)
    assert close(got, 0.0), f"box #57 at (1.2, 0) is along the x axis, 0 degrees, got {got:.1f}"


def test_box_at_30_degrees():
    show("box #58", 30, 1.5)
    x, y = box_position(30, 1.5)
    got = heading(x, y)
    assert close(got, 30.0), f"box #58 is at 30 degrees, got {got:.1f}"


def test_box_straight_along_y():
    got = heading(0.0, 1.1)
    assert close(got, 90.0), f"(0, 1.1) is a quarter turn anticlockwise, 90 degrees, got {got:.1f}"


def test_box_behind_the_shoulder():
    got = heading(-1.0, 0.0)
    assert close(got, 180.0), f"(-1, 0) is straight behind, 180 degrees, got {got:.1f}"


def test_every_bearing_round_trip():
    for bearing in [-150, -90, -30, 0, 30, 90, 150]:
        x, y = box_position(bearing, 1.2)
        got = heading(x, y)
        assert close(got, bearing), f"a box placed at {bearing} degrees should be aimed at {bearing}, got {got:.1f}"


def test_arrived_at_a_box_at_90_degrees():
    got = box_position(90, 1.0)
    assert at_target(got, (0.0, 1.0)), f"the gripper at {got} is a hair from (0, 1): well inside 1 mm"


def test_arrived_on_a_computed_target():
    assert at_target(box_position(60, 1.0), (0.5, 0.866)), "(0.5, 0.866) is within 1 mm of a box at 60 degrees, 1 m out"


def test_2_mm_off_is_not_there_yet():
    assert not at_target((0.5, 0.5), (0.502, 0.5)), "2 mm off on x is outside the 1 mm tolerance"
    assert not at_target((0.5, 0.5), (0.5, 0.498)), "2 mm off on y is outside the 1 mm tolerance"
