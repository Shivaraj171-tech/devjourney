from lab import viz

from ik.rrr_ik import rrr_ik
from kin.arm3_dh import arm3_frames
from traj.pace import safe_duration, stretch, worst_ratios
from traj.quintic import quintic_timing

VMAX = [2.0, 2.0, 2.5]    # rad/s
AMAX = [8.0, 8.0, 10.0]   # rad/s²
START, GOAL = (0.08, -0.35, 0.55), (0.08, 0.35, 0.55)  # straight past the base axis, 8 cm in front of it
T0 = 2.0


def joints_along_the_line(T, n=100):
    """[q at n + 1 evenly spaced times]: a straight wrist line with quintic timing, elbow up."""
    out = []
    for k in range(n + 1):
        s = quintic_timing(T * k / n, T)[0]
        out.append(rrr_ik([a + s * (b - a) for a, b in zip(START, GOAL)], "up"))
    return out


def test_draw_the_line_past_the_base():
    Q = joints_along_the_line(T0)
    T = safe_duration(Q, T0, VMAX, AMAX)
    viz.arm3d([arm3_frames(q)[1:] for q in Q[::2]], local=False, axes=True, name="pace", target=GOAL, scale=0.08,
              lines=[(START, GOAL)], labels=["base", "frame 1", "frame 2", "wrist"], title="A straight line close to the base",
              caption="The wrist moves smoothly. Watch the base joint whip round as the wrist passes it.")
    for label, dur in (("planned: 2.0 s", T0), (f"after YOUR slowdown: {T:.1f} s", T)):
        P = joints_along_the_line(dur)
        dt = dur / 100
        viz.chart("Base joint speed / its limit", [k / 100 for k in range(1, 100)],
                  [abs(P[k + 1][0] - P[k - 1][0]) / (2 * dt) / VMAX[0] for k in range(1, 100)],
                  label=label, x_label="fraction of the move", y_label="1 = at the limit", hline=1)
    assert Q


def test_ratios_see_the_worst_moment():
    dt = 0.01
    Q = [[0.0], [0.0], [0.05], [0.10], [0.10], [0.10], [0.10]]  # still, a quick turn, still again
    r_v, r_a = worst_ratios(Q, dt, [2.0], [100.0])
    assert abs(r_v - 2.5) < 1e-9, f"in the middle the joint turns 0.10 rad in 0.02 s: 5 rad/s, 2.5 times its limit of 2. Got {r_v:.3f}"
    assert abs(r_a - 5.0) < 1e-9, f"it gets there with 500 rad/s², 5 times its limit of 100. Got {r_a:.3f}"


def test_stretch():
    assert abs(stretch(3.0, 1.0) - 3.0) < 1e-12, f"3 times too fast: 3 times as long, got {stretch(3.0, 1.0)}"
    assert abs(stretch(1.0, 9.0) - 3.0) < 1e-12, f"9 times too much acceleration: also 3 times as long, got {stretch(1.0, 9.0)}"
    assert stretch(0.4, 0.5) == 1.0, "a move within its limits is left alone"


def test_the_slowed_move_respects_every_limit():
    T = safe_duration(joints_along_the_line(T0), T0, VMAX, AMAX)
    r_v = r_a = 0.0
    P, dt = joints_along_the_line(T), T / 100
    for b, q, a in zip(P, P[1:], P[2:]):  # measured here, independently of your worst_ratios
        r_v = max([r_v] + [abs(y - x) / (2 * dt) / v for x, y, v in zip(b, a, VMAX)])
        r_a = max([r_a] + [abs(x - 2 * m + y) / dt ** 2 / lim for x, m, y, lim in zip(b, q, a, AMAX)])
    assert r_v <= 1 + 1e-6 and r_a <= 1 + 1e-6, f"over {T:.2f} s a joint still reaches {r_v:.2f}x its speed limit and {r_a:.2f}x its acceleration limit"
    assert max(r_v, r_a) > 0.99, f"over {T:.2f} s the arm uses only {max(r_v, r_a) * 100:.0f}% of its limits: slower than it has to be"
