import math

from lab import viz

from basics.cross import turning


def check(r, f, want):
    got = turning(r, f)
    assert abs(got - want) < 1e-9, f"r = {r}, push {f}: the torque should be {want} N m, got {got:.2f}"


def test_push_up_on_the_right():
    check((0.3, 0.0), (0.0, 20.0), 6.0)


def test_push_right_on_the_top():
    check((0.0, 0.3), (20.0, 0.0), -6.0)


def test_pull_along_the_spanner():
    check((0.3, 0.0), (50.0, 0.0), 0.0)


def test_a_slanted_push():
    check((0.3, 0.1), (5.0, 10.0), 2.5)


def test_chart_all_directions():
    degs = list(range(0, 361, 10))
    got = [turning((0.3, 0.0), (20 * math.cos(math.radians(d)), 20 * math.sin(math.radians(d)))) for d in degs]
    viz.chart("torque", degs, got, hline=0, x_label="direction of the push (degrees)", y_label="N m", label="your torque",
              title="A 20 N push on a 0.3 m spanner")
    assert abs(got[9] - 6.0) < 1e-9 and abs(got[27] + 6.0) < 1e-9, (
        f"pushing up should give 6 and pushing down -6, got {got[9]:.1f} and {got[27]:.1f}")
