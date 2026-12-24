from lab import viz

from real.arm import URDF
from real.limits import problem
from real.urdf import read_joints

MOVING = [j for j in read_joints(URDF) if j["type"] != "fixed"]


def move(joint, start, end, seconds, dt=0.1):
    """One joint goes from start to end, the others stay at 0."""
    n = round(seconds / dt)
    times = [k * dt for k in range(n + 1)]
    path = [[0.0] * 6 for _ in times]
    for k, angles in enumerate(path):
        angles[joint] = start + (end - start) * k / n
    return times, path


def test_a_gentle_move():
    assert problem(MOVING, *move(0, 0, 1.5, 2.0)) is None


def test_out_of_range():
    got = problem(MOVING, *move(2, 0, 3.5, 5.0))
    assert got and "elbow_joint" in got and "range" in got, f"3.5 rad is beyond the elbow's range, got {got!r}"


def test_the_move_that_stopped_the_arm():
    times, path = move(1, 0, 2.4, 0.2)
    speeds = [abs(b[1] - a[1]) / (t - s) for s, t, a, b in zip(times, times[1:], path, path[1:])]
    viz.chart("speed", times[:-1], speeds, label="shoulder lift", hline=3.1416, x_label="s", y_label="rad/s", title="The line is the limit in the file")
    got = problem(MOVING, times, path)
    assert got and "shoulder_lift_joint" in got and "fast" in got, f"the shoulder would turn at {speeds[0]:.0f} rad/s, got {got!r}"


def test_a_slow_wide_swing():
    got = problem(MOVING, [0.0, 10.0], [[-2.0] + [0.0] * 5, [2.0] + [0.0] * 5])
    assert got is None, f"4 rad in 10 s is only 0.4 rad/s, got {got!r}"


def test_just_below_and_just_above():
    assert problem(MOVING, *move(5, 0, 1.5, 0.5)) is None, "3.0 rad/s is allowed"
    assert problem(MOVING, *move(5, 0, 1.65, 0.5)), "3.3 rad/s is above the limit"
