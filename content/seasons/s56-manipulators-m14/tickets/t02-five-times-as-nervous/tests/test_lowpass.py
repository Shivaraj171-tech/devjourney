import statistics

from lab import viz

from near.lowpass import low_pass
from near.noise import trembling

RATES = (100, 250, 500, 1000)


def rise_time(rate, tau):
    """Seconds until a sudden push of 10 N shows as 6.3 N."""
    got = low_pass([0.0] + [10.0] * rate, 1 / rate, tau)
    return next(k for k, v in enumerate(got) if v >= 6.3) / rate


def test_every_arm_takes_the_same_time():
    for rate in (100, 500):
        got = low_pass([0.0] + [10.0] * (rate // 2), 1 / rate, 0.1)
        viz.chart("push", [k / rate for k in range(len(got))], got, label=f"{rate} readings per second", hline=6.3, x_label="s", y_label="N", title="A sudden push of 10 N, time constant 0.1 s")
    times = [rise_time(rate, 0.1) for rate in RATES]
    assert all(abs(t - 0.1) < 0.015 for t in times), f"63 % should be reached after 0.1 s, got {[round(t, 3) for t in times]} s"


def test_the_time_constant_counts():
    assert abs(rise_time(500, 0.4) - 0.4) < 0.02, f"with 0.4 s asked for, it takes {rise_time(500, 0.4):.2f} s"


def test_more_readings_make_it_calmer():
    slow, fast = (statistics.pstdev(low_pass(trembling([0.0] * 20 * rate, 2.0), 1 / rate, 0.1)[rate:]) for rate in (100, 500))
    assert fast < 0.65 * slow, f"trembles by {slow:.2f} N at 100 readings per second and by {fast:.2f} N at 500"


def test_it_starts_at_the_first_reading():
    assert low_pass([7.0, 7.0], 0.01, 0.1) == [7.0, 7.0]
    assert low_pass([], 0.01, 0.1) == []
