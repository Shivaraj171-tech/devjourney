from lab import viz

from real.arm import JOINTS
from real.message import to_message


def build(gaps):
    path = [[0.3 * k] * 6 for k in range(len(gaps) + 1)]
    return to_message(path, [[0.0] * 6 for _ in path], gaps)


def refuses(message):
    """Why the controller refuses a message, or None. (Two of the checks the real one makes.)"""
    times = [p.time_from_start for p in message.points]
    for a, b in zip(times, times[1:]):
        if b <= a:
            return f"a point at {a:.1f} s is followed by one at {b:.1f} s"
    if any(abs(v) > 1e-9 for v in message.points[-1].velocities):
        return "the arm is still moving at the last point"
    return None


def test_two_points():
    message = build([1.5])
    assert [p.time_from_start for p in message.points] == [0.0, 1.5]


def test_names_and_angles():
    message = build([1.0, 1.0])
    assert message.joint_names == list(JOINTS)
    assert [p.positions[0] for p in message.points] == [0.0, 0.3, 0.6]


def test_four_points():
    message = build([1.0, 0.5, 1.0])
    times = [p.time_from_start for p in message.points]
    viz.chart("due", range(4), times, label="due at", x_label="point", y_label="s", title="When each point is due")
    assert times == [0.0, 1.0, 1.5, 2.5], f"got {times}"


def test_the_controller_takes_it():
    why = refuses(build([1.0, 1.0, 1.0]))
    assert why is None, f"the controller refuses: {why}"
