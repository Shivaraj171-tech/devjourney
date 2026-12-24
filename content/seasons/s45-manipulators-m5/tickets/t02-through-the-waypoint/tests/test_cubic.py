import math

from lab import viz

from kin.arm3_dh import arm3_frames
from rigid.mat import mat_vec
from traj.cubic import cubic, evaluate, through
from vel.geometric import geometric_jacobian, origin

Q0 = [-0.7, 0.3, 0.6]
VIA = [0.1, 0.9, -0.3]
Q1 = [0.9, 0.4, 0.3]
V_VIA = [1.0, 0.0, 0.0]  # keep turning at the waypoint; the lift tops out there
T1, T2 = 1.0, 1.0


def test_draw_passing_through_the_waypoint():
    at = through(Q0, VIA, Q1, V_VIA, T1, T2)
    frames, arrows, times, angle, speed = [], [], [], [], []
    for k in range(61):
        t = (T1 + T2) * k / 60
        q, qdot = at(t)
        F = arm3_frames(q)
        v = mat_vec(geometric_jacobian(F)[:3], qdot)
        frames.append(F[1:])
        arrows.append([{"start": origin(F[-1]), "vec": [0.3 * x for x in v], "label": "velocity (x0.3)"}])
        times.append(t)
        angle.append(q[0])
        speed.append(qdot[0])
    via = origin(arm3_frames(VIA)[-1])
    viz.arm3d(frames, local=False, axes=True, arrows=arrows, name="via", target=origin(arm3_frames(Q1)[-1]), scale=0.08,
              points=[(*via, "waypoint")], labels=["base", "frame 1", "frame 2", "wrist"], title="Over the tote wall without stopping",
              caption="YOUR cubics: start, through the waypoint at full swing, stop on the target.")
    viz.chart("Joint 1", times, angle, label="angle (rad)", x_label="time (s)", y_label="rad, rad/s")
    viz.chart("Joint 1", times, speed, label="speed (rad/s)")
    assert frames


def test_rest_to_rest():
    c = cubic(0.2, 1.0, 0.0, 0.0, 2.0)
    assert abs(evaluate(c, 0.0)[0] - 0.2) < 1e-12 and abs(evaluate(c, 2.0)[0] - 1.0) < 1e-12, "from 0.2 to 1.0 in 2 s"
    assert abs(evaluate(c, 2.0)[1]) < 1e-12, "at rest at the end"


def test_all_four_conditions():
    for x0, x1, v0, v1, T in [(0.0, 1.0, 0.5, 0.0, 2.0), (0.3, -0.4, 0.0, -1.0, 1.5), (0.1, 0.8, 1.0, 0.4, 1.0)]:
        c = cubic(x0, x1, v0, v1, T)
        start, end = evaluate(c, 0.0), evaluate(c, T)
        case = f"cubic(x0={x0}, x1={x1}, v0={v0}, v1={v1}, T={T})"
        assert abs(start[0] - x0) < 1e-9 and abs(start[1] - v0) < 1e-9, f"{case} must start at {x0} with speed {v0}, got {start[:2]}"
        assert abs(end[0] - x1) < 1e-9, f"{case} must arrive at {x1}, it is at {end[0]:.3f}"
        assert abs(end[1] - v1) < 1e-9, f"{case} must arrive with speed {v1}, it has {end[1]:.3f}"


def test_no_jump_at_the_waypoint():
    at = through(Q0, VIA, Q1, V_VIA, T1, T2)
    (qa, va), (qb, vb) = at(T1 - 1e-9), at(T1 + 1e-9)
    assert math.dist(qa, qb) < 1e-6, f"position jumps at the waypoint: joint 1 goes from {qa[0]:.3f} to {qb[0]:.3f} rad"
    assert math.dist(va, vb) < 1e-6, f"speed jumps at the waypoint: joint 1 goes from {va[0]:.3f} to {vb[0]:.3f} rad/s"
    assert math.dist(qb, VIA) < 1e-6, "and the arm really passes through it"
