import math

from lab import viz

from kin.arm3_dh import arm3_frames
from traj.sync import path_limits, sync_duration, sync_move
from vel.geometric import origin

VMAX = [0.8, 2.0, 2.5]   # the base carries the whole arm: it is the slow one
AMAX = [3.0, 8.0, 10.0]
Q0 = [-0.5, 0.2, 1.2]
Q1 = [0.4, 0.8, -0.4]


def test_draw_arriving_together():
    T = sync_duration(Q0, Q1, VMAX, AMAX)
    frames, times, used = [], [], [[], [], []]
    for k in range(51):
        q, qdot = sync_move(Q0, Q1, VMAX, AMAX, T * k / 50)
        frames.append(arm3_frames(q)[1:])
        times.append(T * k / 50)
        for j in range(3):
            used[j].append(abs(qdot[j]) / VMAX[j])
    viz.arm3d(frames, local=False, axes=True, name="sync", target=origin(arm3_frames(Q1)[-1]), scale=0.08,
              labels=["base", "frame 1", "frame 2", "wrist"], title=f"Three joints, one clock ({T:.2f} s)",
              caption="YOUR limits on s(t): all joints start and stop together, and none goes over its own limit.")
    for j in range(3):
        viz.chart("Joint speed / its own limit", times, used[j], label=f"joint {j + 1}", x_label="time (s)", y_label="1 = at the limit", hline=1)
    assert frames


def test_the_tightest_joint_sets_the_limits():
    v_s, a_s = path_limits(Q0, Q1, VMAX, AMAX)
    assert abs(v_s - 0.8 / 0.9) < 1e-9, f"ds/dt: joint 1 allows 0.8 / 0.9 = 0.889, joints 2 and 3 allow more. Got {v_s:.3f}"
    assert abs(a_s - 3.0 / 0.9) < 1e-9, f"d²s/dt²: joint 1 allows 3 / 0.9 = 3.333, joints 2 and 3 allow more. Got {a_s:.3f}"


def test_no_joint_goes_over_its_limit():
    T = sync_duration(Q0, Q1, VMAX, AMAX)
    speeds = [sync_move(Q0, Q1, VMAX, AMAX, T * k / 200)[1] for k in range(201)]
    for j in range(3):
        top = max(abs(qdot[j]) for qdot in speeds)
        assert top <= VMAX[j] + 1e-9, f"joint {j + 1} turns at {top:.2f} rad/s, its limit is {VMAX[j]}"


def test_speed_and_acceleration_can_come_from_different_joints():
    got = path_limits([0.0, 0.0], [1.0, 1.0], [1.0, 3.0], [9.0, 2.0])
    assert max(abs(a - b) for a, b in zip(got, (1.0, 2.0))) < 1e-12, f"joint 1 limits the speed, joint 2 the acceleration: (1.0, 2.0), got {got}"


def test_a_joint_that_stays_put_has_no_say():
    got = path_limits([0.0, 0.5, 0.0], [1.0, 0.5, -0.5], [1.0, 1.0, 1.0], [2.0, 2.0, 2.0])
    assert max(abs(a - b) for a, b in zip(got, (1.0, 2.0))) < 1e-12, f"joint 2 doesn't move, joint 1 decides: (1.0, 2.0), got {got}"


def test_everyone_arrives_at_the_end():
    T = sync_duration(Q0, Q1, VMAX, AMAX)
    assert math.dist(sync_move(Q0, Q1, VMAX, AMAX, T)[0], Q1) < 1e-9, "at T the arm is at the goal"
    assert sync_duration(Q0, Q0, VMAX, AMAX) == 0.0, "already there: no move at all"
