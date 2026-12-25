import statistics

from lab import viz

from near.blend import blend
from near.noise import trembling

LASER, SOUND = trembling([400.0] * 4000, 2.0, seed=1), trembling([400.0] * 4000, 10.0, seed=2)


def trembles(spread_b):
    other = trembling([400.0] * 2000, spread_b, seed=3)
    return statistics.pstdev(blend(a, 2.0, b, spread_b)[0] for a, b in zip(LASER, other))


def test_two_are_better_than_the_best_one():
    got = statistics.pstdev(blend(a, 2.0, b, 10.0)[0] for a, b in zip(LASER, SOUND))
    assert got < statistics.pstdev(LASER), f"the laser alone trembles by {statistics.pstdev(LASER):.2f} mm, both together by {got:.2f} mm"


def test_a_bad_second_sensor_does_no_harm():
    spreads = [1, 2, 3, 5, 10, 20, 40]
    got = [trembles(s) for s in spreads]
    viz.chart("blend", spreads, got, label="both together", hline=2.0, x_label="spread of the second sensor (mm)", y_label="mm", title="The laser is good to 2 mm. What does a second sensor add?")
    assert max(got) < 2.1, f"with a second sensor of 40 mm the result trembles by {got[-1]:.1f} mm"


def test_equal_sensors_share_equally():
    value, spread = blend(10.0, 3.0, 20.0, 3.0)
    assert abs(value - 15.0) < 1e-9 and abs(spread - 3.0 / 2 ** 0.5) < 1e-9


def test_the_calmer_one_gets_more_say():
    value, _ = blend(100.0, 1.0, 110.0, 3.0)
    assert abs(value - 101.0) < 1e-9, f"with spreads of 1 and 3 the second one gets a tenth, got {value:.1f}"


def test_it_knows_how_good_it_is():
    value, spread = blend(100.0, 2.0, 100.0, 10.0)
    assert abs(spread - 1.961) < 0.001, f"the blend trembles by 1.96, it says {spread:.2f}"
