import statistics

from lab import viz

from near.noise import trembling
from near.smooth import smooth

STILL = trembling([0.0] * 400, 2.0, seed=5)


def live(readings, n):
    """What the arm gets: at each moment it only has the readings so far."""
    return [smooth(readings[:k + 1], n)[-1] for k in range(len(readings))]


def test_the_report_shows_what_the_arm_had():
    report, arm = smooth(STILL, 9), live(STILL, 9)
    worst = max(abs(a - b) for a, b in zip(report, arm))
    viz.chart("force", range(60), report[100:160], label="in the report", x_label="moment", y_label="N", title="The same function, once afterwards and once live")
    viz.chart("force", range(60), arm[100:160], label="on the arm")
    assert worst < 1e-9, f"report and arm differ by up to {worst:.1f} N"


def test_tomorrow_does_not_change_today():
    push = [0.0] * 20 + [30.0] * 20
    assert max(smooth(push, 9)[:20]) == 0, "the average rises before anybody pushes"


def test_nine_readings_tremble_a_third_as_much():
    spread = statistics.pstdev(live(STILL, 9)[8:])
    assert 0.5 < spread < 0.85, f"the sensor trembles by 2 N, the average of nine by {spread:.2f} N"


def test_the_first_moments():
    assert smooth([4.0, 6.0, 8.0], 2) == [4.0, 5.0, 7.0]
    assert smooth([], 5) == []


def test_the_price_is_a_delay():
    ramp = [float(k) for k in range(50)]
    assert abs(ramp[40] - smooth(ramp, 9)[40] - 4.0) < 1e-9, "nine readings lag by four moments behind an even rise"
