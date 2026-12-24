from lab import viz

from real.msgs import JointTrajectory, Point
from real.slower import slow

PLAN = JointTrajectory(["elbow_joint"], [Point([0.0], [0.0], 0.0), Point([0.4], [0.6], 1.0), Point([1.0], [0.4], 2.0), Point([1.2], [0.0], 3.0)])


def play(message, n=60):
    """What the controller does: a cubic between two points that fits both angles and both velocities."""
    times, angles = [], []
    for a, b in zip(message.points, message.points[1:]):
        T = b.time_from_start - a.time_from_start
        for k in range(n):
            u = k / n
            h = (2 * u**3 - 3 * u**2 + 1, u**3 - 2 * u**2 + u, 3 * u**2 - 2 * u**3, u**3 - u**2)
            times.append(a.time_from_start + u * T)
            angles.append(h[0] * a.positions[0] + h[1] * T * a.velocities[0] + h[2] * b.positions[0] + h[3] * T * b.velocities[0])
    return times, angles


def test_as_planned():
    got = slow(PLAN, 100)
    assert [(p.positions, p.velocities, p.time_from_start) for p in got.points] == [(p.positions, p.velocities, p.time_from_start) for p in PLAN.points]


def test_four_times_as_long():
    got = slow(PLAN, 25)
    assert [p.time_from_start for p in got.points] == [0.0, 4.0, 8.0, 12.0]
    assert [p.positions for p in got.points] == [p.positions for p in PLAN.points], "the places stay the same"


def test_a_quarter_of_the_speed():
    got = slow(PLAN, 25).points[1].velocities[0]
    assert abs(got - 0.15) < 1e-9, f"0.6 rad/s at 25 % is 0.15 rad/s, got {got}"


def test_the_same_path():
    planned, (times, angles) = play(PLAN)[1], play(slow(PLAN, 25))
    viz.chart("path", times, planned, label="the planned path, stretched", x_label="s", y_label="rad", title="The elbow at 25 %")
    viz.chart("path", times, angles, label="what the controller drives")
    off = max(abs(a - b) for a, b in zip(planned, angles))
    assert off < 1e-9, f"the arm leaves the planned path by {off:.2f} rad"


def test_the_plan_itself_stays():
    slow(PLAN, 50)
    assert PLAN.points[1].velocities == [0.6] and PLAN.points[1].time_from_start == 1.0, "slow() must not change the message it gets"
