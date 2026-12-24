from lab import viz

from plan.margin import inflate, margin


def really_needed(speed, error=0.01, reaction=0.05, deceleration=5.0, dt=1e-4):
    """Drive, wait for the reaction, brake, and measure how far the arm got."""
    x, v, t = 0.0, speed, 0.0
    while v > 0:
        x += v * dt
        t += dt
        if t > reaction:
            v -= deceleration * dt
    return x + error


def test_standing_still_needs_only_the_error():
    assert abs(margin(0.0) - 0.01) < 1e-9


def test_at_one_metre_per_second():
    got = margin(1.0)
    assert abs(got - 0.16) < 1e-9, f"1 cm + 5 cm + 10 cm should be 0.16 m, got {got:.3f}"


def test_at_two_metres_per_second():
    got = margin(2.0)
    assert abs(got - 0.51) < 1e-9, f"1 cm + 10 cm + 40 cm should be 0.51 m, got {got:.3f}"


def test_against_a_simulated_stop():
    speeds = [k / 10 for k in range(0, 21)]
    need, got = [really_needed(v) for v in speeds], [margin(v) for v in speeds]
    viz.chart("air", speeds, need, label="measured in a stop", x_label="speed (m/s)", y_label="m", title="Air needed to stop in time")
    viz.chart("air", speeds, got, label="your margin")
    worst = max(n - g for n, g in zip(need, got))
    assert worst < 0.002, f"at one of these speeds the arm slides {worst:.2f} m further than your margin"


def test_inflate():
    assert inflate([(0.3, 0.6, 0.04)], 0.01)[0] == (0.3, 0.6, 0.05)
