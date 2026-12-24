import math

from lab import viz

from kin.arm3_dh import arm3_frames
from rigid.mat import mat_vec
from traj.timing import linear, move
from vel.geometric import geometric_jacobian, origin

Q0 = [-0.6, 0.2, 0.9]
Q1 = [0.9, 0.8, -0.5]
T = 2.0


def test_draw_the_move():
    frames, arrows, times, joint1, speed1 = [], [], [], [], []
    for k in range(51):
        t = 1.25 * T * k / 50  # keep watching for half a second after the move should be over
        q, qdot = move(Q0, Q1, t, T)
        F = arm3_frames(q)
        v = mat_vec(geometric_jacobian(F)[:3], qdot)
        frames.append(F[1:])
        arrows.append([{"start": origin(F[-1]), "vec": [0.3 * x for x in v], "label": "velocity (x0.3)"}])
        times.append(t)
        joint1.append(q[0])
        speed1.append(qdot[0])
    viz.arm3d(frames, local=False, axes=True, arrows=arrows, name="move", target=origin(arm3_frames(Q1)[-1]), scale=0.08,
              labels=["base", "frame 1", "frame 2", "wrist"], title="A 2 second move, watched for 2.5 seconds",
              caption="YOUR move(): the wrist should stop on the target, and its velocity arrow should vanish there.")
    viz.chart("Joint 1", times, joint1, label="angle (rad)", x_label="time (s)", y_label="rad, rad/s")
    viz.chart("Joint 1", times, speed1, label="speed you report (rad/s)")
    assert frames


def test_starts_and_arrives():
    assert math.dist(move(Q0, Q1, 0.0, T)[0], Q0) < 1e-12, "at t = 0 the arm is at q0"
    got = move(Q0, Q1, T, T)[0]
    assert math.dist(got, Q1) < 1e-12, f"at t = T the arm is at q1 = {Q1}, got {[round(x, 3) for x in got]}"


def test_stays_at_the_goal_afterwards():
    got = move(Q0, Q1, 2.5, T)[0]
    assert math.dist(got, Q1) < 1e-12, (
        f"0.5 s after a 2 s move the arm must still be at q1 = {Q1}, got {[round(x, 3) for x in got]}: it drove on past the box")
    before = move(Q0, Q1, -0.5, T)[0]
    assert math.dist(before, Q0) < 1e-12, f"before the move starts the arm waits at q0, got {[round(x, 3) for x in before]}"


def test_reported_speed_is_the_real_speed():
    h = 1e-5
    for t, dur in [(0.7, 2.0), (1.5, 2.0), (1.0, 4.0), (0.2, 0.5)]:
        ahead, behind = move(Q0, Q1, t + h, dur)[0], move(Q0, Q1, t - h, dur)[0]
        real = [(a - b) / (2 * h) for a, b in zip(ahead, behind)]
        got = move(Q0, Q1, t, dur)[1]
        assert math.dist(got, real) < 1e-6, (
            f"a {dur} s move at t = {t}: joint 1 really turns at {real[0]:.3f} rad/s, qdot says {got[0]:.3f}")


def test_at_rest_outside_the_move():
    for t in (-0.1, 2.1):
        s_dot = linear(t, T)[1]
        assert s_dot == 0, f"at t = {t} (outside the 2 s move) nothing moves: ds/dt must be 0, got {s_dot}"
