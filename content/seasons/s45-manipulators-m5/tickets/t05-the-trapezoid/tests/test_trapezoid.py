from lab import viz

from kin.arm3_dh import arm3_frames
from traj.trapezoid import profile, sample
from vel.geometric import origin

VMAX, AMAX = 2.0, 8.0
Q0 = [-0.6, 0.6, 0.4]
LONG, SHORT = 1.4, 0.2  # rad of base turn: across the belt, then a nudge to the next slot


def test_draw_a_long_move_and_a_nudge():
    T1, T2 = profile(LONG, VMAX, AMAX)[0], profile(SHORT, VMAX, AMAX)[0]
    total, frames, times, speed = T1 + T2, [], [], []
    for k in range(81):
        t = total * k / 80
        if t < T1:
            x, v, _ = sample(t, LONG, VMAX, AMAX)
        else:
            x, v, _ = sample(t - T1, SHORT, VMAX, AMAX)
            x += LONG
        frames.append(arm3_frames([Q0[0] + x, Q0[1], Q0[2]])[1:])
        times.append(t)
        speed.append(v)
    goal = arm3_frames([Q0[0] + LONG + SHORT, Q0[1], Q0[2]])[-1]
    viz.arm3d(frames, local=False, axes=True, name="trapezoid", target=origin(goal), scale=0.08,
              labels=["base", "frame 1", "frame 2", "wrist"], title="Across the belt, then one slot further",
              caption="YOUR profile drives the base: a 1.4 rad swing, then a 0.2 rad nudge.")
    viz.chart("Base speed", times, speed, label="speed (rad/s)", x_label="time (s)", y_label="rad/s", hline=VMAX)
    assert frames


def test_long_move_cruises():
    T, ta, v = profile(LONG, VMAX, AMAX)
    assert abs(ta - 0.25) < 1e-12 and v == VMAX, f"0.25 s to reach 2 rad/s at 8 rad/s², got ta = {ta}, v = {v}"
    assert abs(T - 0.95) < 1e-12, f"1.4 / 2 + 2 / 8 = 0.95 s, got {T}"


def test_short_move_never_reaches_top_speed():
    T, ta, v = profile(SHORT, VMAX, AMAX)
    assert T >= 2 * ta - 1e-12, f"a {SHORT} rad nudge: {ta:.3f} s speeding up and {ta:.3f} s braking don't fit in T = {T:.3f} s"
    assert abs(0.5 * v * T - SHORT) < 1e-9, f"the area under the speed curve is the distance: want {SHORT}, got {0.5 * v * T:.3f}"
    assert abs(v - AMAX * ta) < 1e-9, f"the top speed is what ta seconds at {AMAX} rad/s² give: {AMAX * ta:.3f}, got {v:.3f}"


def test_position_never_jumps():
    for D in (LONG, 0.5, SHORT, 0.02, -SHORT):
        T = profile(abs(D), VMAX, AMAX)[0]
        xs = [sample(T * k / 1000, D, VMAX, AMAX)[0] for k in range(-5, 1006)]
        jump = max(abs(b - a) for a, b in zip(xs, xs[1:]))
        allowed = VMAX * T / 1000 + 1e-9
        assert jump <= allowed, f"D = {D}: the position jumps by {jump:.4f} rad in one tick (at top speed: {allowed:.4f})"
        assert xs[0] == 0 and abs(xs[-1] - D) < 1e-12, f"D = {D}: starts at 0 and ends at D, got {xs[0]} and {xs[-1]}"


def test_faster_than_the_smooth_timings():
    for D in (LONG, SHORT):
        T = profile(D, VMAX, AMAX)[0]
        cubic = max(1.5 * D / VMAX, (6 * D / AMAX) ** 0.5)
        assert T < cubic, f"D = {D}: under the same limits the trapezoid beats the cubic ({cubic:.3f} s), got {T:.3f} s"
