from lab import viz

from armlog.log import last_angle, peak, travel

# One box, tote to conveyor and back: the shoulder swings out to 40 degrees and home again.
ONE_BOX = [0.0, 10.0, 20.0, 30.0, 40.0, 30.0, 20.0, 10.0]
MORNING = ONE_BOX * 3 + [0.0]  # three boxes, then home


def show(angles, total):
    ticks = list(range(len(angles)))
    viz.chart("Shoulder log", ticks, angles, label="shoulder", x_label="tick (0.05 s)", y_label="degrees",
              title=f"Three boxes: travel() says {total:.0f} degrees")


def test_last_angle_is_the_newest_reading():
    assert last_angle([0.0, 12.5, 25.0]) == 25.0, "the newest reading is the last one in the list"


def test_peak_is_the_largest_angle():
    assert peak(ONE_BOX) == 40.0, "the shoulder swung out to 40 degrees"


def test_a_move_one_way():
    got = travel([0.0, 10.0, 20.0, 30.0])
    assert got == 30.0, f"0 to 30 degrees in three ticks is 30 degrees of travel, got {got}"


def test_out_and_back_counts_both_ways():
    got = travel([0.0, 20.0, 40.0, 20.0, 0.0])
    assert got == 80.0, f"out to 40 degrees and back is 80 degrees of wear on the gearbox, got {got}"


def test_three_boxes_this_morning():
    got = travel(MORNING)
    show(MORNING, got)
    assert got == 240.0, f"three boxes, 80 degrees each, is 240 degrees of travel, got {got}"


def test_a_log_with_one_reading_has_not_moved():
    assert travel([15.0]) == 0.0, "one reading, no moves: 0 degrees of travel"
