"""Checks for the share-the-table project."""

import cell
import guard
from lab import viz


def need(name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(guard, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


def true_room(speed):
    return cell.WALK * (cell.REACT + speed / cell.BRAKES) + speed * cell.REACT + speed ** 2 / (2 * cell.BRAKES)


def run(**how):
    table = cell.Cell(**how)
    need("work")(table)
    assert table.log, "the arm never got a speed: call table.go(speed) in every round"
    return table


def test_distance_survives_wild_readings():
    distance = need("distance")
    assert distance([1.0, 4.0, 1.02, 4.0, 0.98]) == 1.02, "two of the five readings are wild, the person is about 1 m away"
    assert distance([2.0, None, 1.9, 0.05, 2.1]) == 1.9, "of 0.05, 1.9, 2.0 and 2.1 take the smaller one in the middle"


def test_blind_means_zero():
    distance = need("distance")
    assert distance([None, None, 2.0, None, 2.0]) == 0.0, "two readings aren't enough to move"
    assert distance([]) == 0.0


def test_room_for_a_speed():
    room = need("room")
    for speed in (0.0, 0.4, 1.0):
        want = true_room(speed) + cell.EXTRA
        assert abs(room(speed) - want) < 1e-9, f"{speed} m/s needs {want:.3f} m, got {room(speed):.3f}"


def test_speed_for_a_distance():
    allowed = need("allowed")
    for speed in (0.1, 0.35, 0.8):
        got = allowed(true_room(speed) + cell.EXTRA)
        assert abs(got - speed) < 0.01, f"{true_room(speed) + cell.EXTRA:.3f} m allow {speed} m/s, got {got:.3f}"
    assert allowed(0.2) == 0, "20 cm isn't enough even for a slow arm"
    assert abs(allowed(5.0) - cell.TOP) < 0.01, "with nobody near, the arm goes as fast as it can and no faster"


def test_alone_at_the_table():
    table = run(person=lambda t: 3.0)
    assert table.done() and table.time < 14, f"with nobody near, 12 m at 1 m/s take a bit more than 12 s, got {table.time:.0f} s"


def test_never_too_fast():
    for seed in (1, 2, 3, 4):
        table = run(seed=seed)
        if seed == 1:
            ticks = table.log[::5]
            viz.chart("cell", [t for t, _, _ in ticks], [gap for _, gap, _ in ticks], label="person (m)", x_label="s", y_label="m and m/s", title="The person comes twice")
            viz.chart("cell", [t for t, _, _ in ticks], [v for _, _, v in ticks], label="arm (m/s)")
        for t, gap, speed in table.log:
            if speed > 0:
                left = gap - true_room(speed)
                assert left > 0, f"after {t:.1f} s the arm goes {speed:.2f} m/s with a person {gap:.2f} m away. They would meet before it stands still"


def test_the_work_gets_done():
    for seed in (1, 2, 3, 4):
        table = run(seed=seed)
        assert table.done(), f"after 60 s only {table.way:.1f} of {cell.PATH:.0f} m are done"
        assert table.time < 19, f"the work took {table.time:.0f} s, less than 17 is possible"


def test_the_scanner_goes_blind():
    table = run(person=lambda t: 3.0, blind=(2.0, 4.0))
    speeds = [v for t, _, v in table.log if 2.6 < t < 4.0]
    assert speeds and max(speeds) == 0, f"without any reading the arm still goes {max(speeds or [0]):.2f} m/s"
    assert table.done(), "when the scanner sees again, the arm should go on"
