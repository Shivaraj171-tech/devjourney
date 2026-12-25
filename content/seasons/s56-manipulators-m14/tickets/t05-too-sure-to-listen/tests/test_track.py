import math
import statistics

from lab import viz

from near.noise import trembling
from near.track import track

N = 3000  # five minutes, ten pictures per second
STEP = 5.0  # mm the belt says it moves
SLIP = trembling([-0.01] * N, 0.3, seed=4)  # and what it really adds
TRUE = [0.0]
for k in range(1, N):
    TRUE.append(TRUE[-1] + STEP + SLIP[k])
CAMERA = trembling(TRUE, 4.0, seed=6)


def errors(moments=N):
    got = track([STEP] * moments, CAMERA[:moments], 0.3, 4.0)
    return [value - true for (value, _), true in zip(got, TRUE)], [spread for _, spread in got]


def test_better_than_the_camera():
    off, _ = errors()
    root = math.sqrt(statistics.fmean(e * e for e in off))
    assert root < 2.0, f"the camera is good to 4 mm, the blend of both only to {root:.1f} mm"


def test_it_still_listens_after_five_minutes():
    off, _ = errors()
    viz.chart("off", [k / 600 for k in range(0, N, 20)], off[::20], label="error", x_label="minutes", y_label="mm", title="How far off is the tracked box?")
    viz.chart("off", [0, 5], [4, 4], label="the camera's spread")
    late = statistics.fmean(off[-300:])
    assert abs(late) < 1.0, f"in the last half minute it is {abs(late):.0f} mm off on average"


def test_it_does_not_get_ever_surer():
    _, spreads = errors()
    assert spreads[-1] > 0.8, f"it claims to know the place to {spreads[-1]:.2f} mm, while the belt slips by 0.3 mm at every step"


def test_its_own_doubt_is_honest():
    off, spreads = errors()
    inside = statistics.fmean(abs(e) < 2 * s for e, s in zip(off, spreads))
    assert inside > 0.9, f"the error is within twice the claimed spread only {inside:.0%} of the time"


def test_a_belt_that_is_exact():
    got = track([1.0] * 50, trembling([float(k) for k in range(50)], 1.0), 0.0, 1.0)
    assert abs(got[-1][1] - 1 / 50 ** 0.5) < 1e-9, "without any slip it is the average of all readings"
