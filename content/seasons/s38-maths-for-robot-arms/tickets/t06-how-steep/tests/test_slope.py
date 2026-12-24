import math

from lab import viz

from basics.slope import speed_at


def test_steady_move():
    got = speed_at([0.0, 0.1, 0.2], 1, 0.1)
    assert abs(got - 1.0) < 1e-9, f"0.2 rad in 0.2 s should be 1 rad/s, got {got:.2f}"


def test_standing_still():
    got = speed_at([0.7, 0.7, 0.7], 1, 0.1)
    assert abs(got) < 1e-9, f"a joint at rest should have speed 0, got {got:.2f}"


def test_moving_back():
    got = speed_at([0.9, 0.6, 0.3], 1, 0.5)
    assert abs(got + 0.6) < 1e-9, f"0.6 rad back in 1 s should be -0.6 rad/s, got {got:.2f}"


def test_on_a_curve():
    dt = 0.01
    q = [(k * dt) ** 2 for k in range(400)]
    got = speed_at(q, 300, dt)
    assert abs(got - 6.0) < 1e-6, f"the slope of t squared at t = 3 should be 6, got {got:.2f}"


def test_a_whole_move():
    dt, T = 0.05, 2.0
    ts = [k * dt for k in range(41)]
    q = [3 * (t / T) ** 2 - 2 * (t / T) ** 3 for t in ts]
    real = [6 * (t / T) * (1 - t / T) / T for t in ts]
    got = [speed_at(q, i, dt) for i in range(1, 40)]
    viz.chart("move", ts, q, label="position (rad)", x_label="s", title="A 1 rad move, and its speed")
    viz.chart("move", ts[1:40], got, label="your speed (rad/s)")
    viz.chart("move", ts, real, label="real speed (rad/s)")
    worst = max(abs(a - b) for a, b in zip(got, real[1:40]))
    assert worst < 0.01, f"your speed should follow the real one, got {worst:.2f} rad/s off at worst"
