import math

from lab import viz

from kin.arm3_dh import arm3_frames
from traj.duration import PEAKS, min_duration, move_duration
from traj.cubic import cubic_timing
from traj.quintic import quintic_timing
from vel.geometric import origin

VMAX = [2.0, 2.0, 2.5]    # rad/s
AMAX = [8.0, 8.0, 10.0]   # rad/s²
Q0 = [-1.2, 0.9, -0.4]
Q1 = [1.2, 0.3, 0.8]
TIMING = {"cubic": cubic_timing, "quintic": quintic_timing}


def peaks(D, T, kind):
    """Measured on 2001 samples of the real move: (top speed, top acceleration)."""
    samples = [TIMING[kind](T * k / 2000, T) for k in range(2001)]
    return max(abs(D * s[1]) for s in samples), max(abs(D * s[2]) for s in samples)


def test_draw_the_quickest_safe_move():
    T = move_duration(Q0, Q1, VMAX, AMAX)
    frames, times, speed, acc = [], [], [], []
    for k in range(51):
        s, sd, sdd = quintic_timing(T * k / 50, T)
        frames.append(arm3_frames([a + s * (b - a) for a, b in zip(Q0, Q1)])[1:])
        times.append(T * k / 50)
        speed.append(max(abs(sd * (b - a)) / v for a, b, v in zip(Q0, Q1, VMAX)))
        acc.append(max(abs(sdd * (b - a)) / m for a, b, m in zip(Q0, Q1, AMAX)))
    viz.arm3d(frames, local=False, axes=True, name="quickest", target=origin(arm3_frames(Q1)[-1]), scale=0.08,
              labels=["base", "frame 1", "frame 2", "wrist"], title=f"Tote to belt in {T:.2f} s",
              caption="The move at the duration YOUR code picked. The chart shows how close the motors get to their limits.")
    viz.chart("Share of the limit used", times, speed, label="speed / limit", x_label="time (s)", y_label="1 = at the limit", hline=1)
    viz.chart("Share of the limit used", times, acc, label="acceleration / limit")
    assert frames


def test_long_move_is_limited_by_speed():
    T = min_duration(2.4, 2.0, 1000.0)
    top = peaks(2.4, T, "quintic")[0]
    assert abs(top - 2.0) < 1e-3, f"2.4 rad with vmax = 2 rad/s: in {T:.3f} s the top speed is {top:.3f} rad/s, it should just touch 2"


def test_short_move_is_limited_by_acceleration():
    for D in (0.1, 0.5):
        T = min_duration(D, 1000.0, 8.0)
        top = peaks(D, T, "quintic")[1]
        assert abs(top - 8.0) < 1e-2, f"{D} rad with amax = 8 rad/s²: in {T:.3f} s the peak acceleration is {top:.2f}, it should just touch 8"


def test_never_over_a_limit_and_never_slower_than_needed():
    for kind in PEAKS:
        for D in (0.05, 0.4, -1.0, 3.0):
            T = min_duration(D, 2.0, 8.0, kind)
            v, a = peaks(D, T, kind)
            used = max(v / 2.0, a / 8.0)
            assert abs(used - 1) < 2e-3, f"{kind}, D = {D}: T = {T:.3f} s uses {used * 100:.0f}% of the tightest limit, want 100%"


def test_the_neediest_joint_decides():
    T = move_duration([0.0, 0.0], [0.2, 0.4], [0.25, 2.0], [50.0, 50.0])
    assert abs(T - 1.5) < 1e-9, f"joint 1 is slow (0.25 rad/s) and needs 15/8 · 0.2 / 0.25 = 1.5 s, got {T:.3f}"
