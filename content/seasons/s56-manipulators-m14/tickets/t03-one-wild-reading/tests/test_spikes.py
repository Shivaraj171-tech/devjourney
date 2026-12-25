from lab import viz

from near.noise import trembling
from near.spikes import calm

LIMIT = 40.0  # N
NIGHT = trembling([2.0] * 60, 0.5, seed=2)
NIGHT[20], NIGHT[41] = 320.0, -310.0


def test_a_quiet_night():
    got = calm(NIGHT)
    viz.chart("night", range(60), NIGHT, label="sensor", hline=LIMIT, x_label="moment", y_label="N", title="Two wild readings")
    viz.chart("night", range(60), got, label="calm")
    stops = [k for k, v in enumerate(got) if abs(v) > LIMIT]
    assert not stops, f"it would stop at the moments {stops}, and nobody was there"


def test_a_real_push_gets_through():
    got = calm([2.0] * 20 + [60.0] * 20)
    late = next((k for k, v in enumerate(got) if v > LIMIT), None)
    assert late is not None, "a real push of 60 N was filtered away"
    assert late - 20 <= 2, f"the push shows only {late - 20} readings later"


def test_the_edge_stays_sharp():
    got = calm([0.0] * 10 + [60.0] * 10)
    between = [v for v in got if 1 < v < 59]
    assert not between, f"the sensor only ever said 0 or 60, the filter says {between[0]:.0f}"


def test_one_wild_value_hardly_moves_it():
    assert abs(calm([2.0, 2.1, 900.0, 1.9, 2.0])[-1] - 2.0) < 0.11


def test_the_first_moments():
    assert calm([3.0, 500.0]) == [3.0, 3.0], "of two readings, take the smaller one: a filter shouldn't invent a push"
    assert calm([]) == []
