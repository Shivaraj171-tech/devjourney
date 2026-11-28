from lab import viz

from armlog.tracking import alarm, tracking_errors, worst_tick

# Packing cell 2, box #208: the plan and what the shoulder encoder read, one value per tick (0.05 s).
TARGETS = [0.0, 5.0, 10.0, 15.0, 20.0, 25.0, 30.0, 35.0, 40.0, 40.0, 40.0]
ACTUALS = [0.0, 5.0, 10.0, 15.0, 20.5, 26.0, 34.0, 36.0, 40.5, 40.0, 40.0]


def show():
    ticks = list(range(len(TARGETS)))
    viz.chart("Cell 2 shoulder", ticks, TARGETS, label="plan", x_label="tick (0.05 s)", y_label="degrees")
    viz.chart("Cell 2 shoulder", ticks, ACTUALS, label="encoder")
    viz.chart("tracking_errors()", ticks, tracking_errors(TARGETS, ACTUALS), label="error", x_label="tick (0.05 s)",
              y_label="degrees (+ is ahead of plan)", hline=0)


def test_errors_are_actual_minus_target():
    got = tracking_errors([10.0, 20.0], [12.0, 19.0])
    assert got == [2.0, -1.0], f"2 degrees ahead, then 1 behind, should be [2.0, -1.0], got {got}"


def test_a_missing_last_reading_is_left_out():
    got = tracking_errors([0.0, 10.0, 20.0], [0.0, 10.0])
    assert got == [0.0, 0.0], f"only two readings to compare, so two errors, got {got}"


def test_the_first_reading_is_tick_0():
    got = worst_tick([3.0, 1.0, 0.0])
    assert got == 0, f"the biggest error is in the first reading, tick 0, got tick {got}"


def test_worst_tick_counts_errors_either_way():
    got = worst_tick([0.5, -2.0, 1.0])
    assert got == 1, f"-2.0 is the biggest error (2 degrees behind), at tick 1, got tick {got}"


def test_a_steady_joint_points_at_tick_0():
    assert worst_tick([0.0, 0.0, 0.0]) == 0, "no error anywhere: the report points at tick 0"


def test_cell_2_alarm_names_the_right_moment():
    show()
    got = alarm(TARGETS, ACTUALS)
    want = "worst error +4.0 deg (joint AHEAD of plan) at tick 6 (t=0.30s)"
    assert got == want, f"the camera shows the shoulder 4 degrees past plan at 0.30 s\n  want: {want}\n  got:  {got}"
