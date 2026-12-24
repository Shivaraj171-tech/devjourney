from lab import viz

from dyn.bodies import ARM3, G
from dyn.inverse2 import torques
from dyn.newton_euler import newton_euler
from kin.arm3_dh import arm3_frames
from rigid.transform import T_apply
from traj.quintic import quintic_timing
from vel.geometric import origin

Q0, Q1, T = [-0.8, 0.2, 0.9], [0.9, 0.9, -0.4], 0.8


def height_energy(q):
    F = arm3_frames(q)
    return sum(m * G * T_apply(F[i + 1], com)[2] for i, (m, com, _) in enumerate(ARM3[1]))


def lifting(q, j, h=1e-6):
    up, down = list(q), list(q)
    up[j] += h
    down[j] -= h
    return (height_energy(up) - height_energy(down)) / (2 * h)


def test_draw_the_move_and_its_torques():
    frames, times, tau = [], [], []
    for k in range(51):
        s, sd, sdd = quintic_timing(T * k / 50, T)
        D = [b - a for a, b in zip(Q0, Q1)]
        q = [a + s * d for a, d in zip(Q0, D)]
        frames.append(arm3_frames(q)[1:])
        times.append(T * k / 50)
        tau.append(newton_euler(ARM3, q, [sd * d for d in D], [sdd * d for d in D]))
    viz.arm3d(frames, local=False, axes=True, name="newton-euler", target=origin(arm3_frames(Q1)[-1]), scale=0.08,
              labels=["base", "frame 1", "frame 2", "wrist"], title="Base, shoulder and elbow together", caption="A 0.8 second move of the 3-joint arm.")
    for j, name in enumerate(("base", "shoulder", "elbow")):
        viz.chart("Joint torques", times, [t[j] for t in tau], label=name, x_label="time (s)", y_label="N m")
    assert frames


def test_the_elbow_holds_the_forearm():
    tau = newton_euler(ARM3, [0.0] * 3, [0.0] * 3, [0.0] * 3)
    assert abs(tau[2] - 1.7658) < 1e-3, f"1.2 kg at 0.15 m: 1.766 N m at the elbow, got {tau[2]:.3f}"


def test_the_shoulder_holds_both_links():
    tau = newton_euler(ARM3, [0.0] * 3, [0.0] * 3, [0.0] * 3)
    assert abs(tau[1] - 10.3986) < 1e-3, f"stretched out level: 2 kg at 0.2 m and 1.2 kg at 0.55 m, 10.399 N m at the shoulder, got {tau[1]:.3f}"
    assert abs(tau[0]) < 1e-9, "gravity can't turn the base: its axis is vertical"


def test_standing_still_matches_the_energy():
    for q in ([0.4, 0.7, -0.9], [-1.0, 1.4, 0.6]):
        got = newton_euler(ARM3, q, [0.0] * 3, [0.0] * 3)
        for j in range(3):
            assert abs(got[j] - lifting(q, j)) < 1e-5, f"q = {q}, joint {j + 1}: lifting costs {lifting(q, j):.3f} N m, got {got[j]:.3f}"


def test_same_numbers_as_the_two_link_formulas():
    from dyn.bodies import I1, I2, L1, L2, LC1, LC2, M1, M2
    import math
    rod = lambda I: [[0.0, 0.0, 0.0], [0.0, I, 0.0], [0.0, 0.0, I]]
    # A joint that never moves tips the plane upright, then come the two links of dyn/gravity.py.
    two = ([[0.0, math.pi / 2, 0.0, 0.0], [L1, 0.0, 0.0, 0.0], [L2, 0.0, 0.0, 0.0]],
           [(0.0, (0.0, 0.0, 0.0), rod(0.0)), (M1, (LC1 - L1, 0.0, 0.0), rod(I1)), (M2, (LC2 - L2, 0.0, 0.0), rod(I2))])
    for q, v, a in [((0.3, 0.8), (0.0, 0.0), (1.0, 2.0)), ((-0.5, 1.4), (2.0, -1.5), (3.0, 1.0))]:
        got, want = newton_euler(two, [0.0, *q], [0.0, *v], [0.0, *a])[1:], torques(q, v, a)
        assert math.dist(got, want) < 1e-9, f"q = {q}, qdot = {v}, qddot = {a}: ticket 5 says {[round(x, 3) for x in want]}, got {[round(x, 3) for x in got]}"
