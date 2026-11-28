import math

from lab import viz

from armlog.encoder import counts_to_degrees, ticks_off_target
from armlog.tracking import tracking_errors

# Monday's shoulder move on the new encoder: the plan in degrees, the encoder in raw counts.
PLAN = [0.0, 9.0, 18.0, 27.0, 36.0, 45.0, 45.0]
COUNTS = [0, 100, 215, 285, 400, 500, 488]


def show(degrees):
    ticks = list(range(len(PLAN)))
    viz.chart("Shoulder, new encoder", ticks, PLAN, label="plan", x_label="tick (0.05 s)", y_label="degrees")
    if len(degrees) == len(PLAN):
        viz.chart("Shoulder, new encoder", ticks, degrees, label="counts_to_degrees()")


def test_1000_counts_is_a_quarter_turn():
    got = counts_to_degrees([0, 1000, 2000, 4000])
    assert got == [0.0, 90.0, 180.0, 360.0], f"4000 counts is a full turn, so 1000 is 90 degrees, got {got}"


def test_small_counts_keep_their_fraction():
    got = counts_to_degrees([1, 215])
    assert len(got) == 2, f"two counts in, two angles out, got {got}"
    assert math.isclose(got[0], 0.09) and math.isclose(got[1], 19.35), f"1 count is 0.09 degrees, 215 is 19.35, got {got}"


def test_an_empty_log_stays_empty():
    assert counts_to_degrees([]) == [], "no readings, no angles"
    assert ticks_off_target([], 1.0) == [], "no errors, no ticks"


def test_ticks_off_target_either_way():
    got = ticks_off_target([0.0, 1.5, -2.0, 0.5, -0.9], 1.0)
    assert got == [1, 2], f"tick 1 is 1.5 ahead and tick 2 is 2.0 behind: both are off by more than 1.0, got {got}"


def test_exactly_at_the_tolerance_is_fine():
    assert ticks_off_target([1.0, -1.0], 1.0) == [], "off by exactly 1.0 is within a 1.0 tolerance"


def test_mondays_move():
    degrees = counts_to_degrees(COUNTS)
    show(degrees)
    assert len(degrees) == len(PLAN), f"one angle per count: {len(COUNTS)} counts, got {len(degrees)} angles"
    got = ticks_off_target(tracking_errors(PLAN, degrees), 1.0)
    assert got == [2, 3, 6], f"Monday's move was more than 1 degree off plan at ticks 2, 3 and 6, got {got}"
