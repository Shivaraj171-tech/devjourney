from lab import viz

from near.noise import trembling
from near.pace import moving

# Two seconds of walking up, ten seconds at the edge, two seconds of walking away.
WALK = [2.4 - 0.06 * k for k in range(20)] + [1.20] * 100 + [1.20 + 0.06 * k for k in range(20)]
GAPS = trembling(WALK, 0.02, seed=8)


def changes(states):
    return sum(a != b for a, b in zip(states, states[1:]))


def test_somebody_stands_at_the_edge():
    got = moving(GAPS)
    viz.chart("gap", [k / 10 for k in range(140)], GAPS, label="distance (m)", hline=1.2, x_label="s", y_label="m, and 1 = moving", title="Sam reads at the edge of the table")
    viz.chart("gap", [k / 10 for k in range(140)], [int(m) for m in got], label="the arm moves")
    assert changes(got) <= 2, f"the arm starts or stops {changes(got)} times. Once to stop and once to go on would do"


def test_it_always_stops_when_close():
    assert not any(m for m, gap in zip(moving(GAPS), GAPS) if gap < 1.20), "it moves although somebody is closer than 1.20 m"


def test_it_goes_on_when_they_have_gone():
    assert moving([1.0, 1.3, 1.5, 1.6])[-1] is True
    assert moving([1.0, 1.3, 1.5, 1.3]) == [False, False, True, True], "between the two limits it stays as it is"


def test_it_begins_at_rest():
    assert moving([1.3]) == [False], "at the start nobody knows, so it waits for a clear answer"
    assert moving([2.0]) == [True]
