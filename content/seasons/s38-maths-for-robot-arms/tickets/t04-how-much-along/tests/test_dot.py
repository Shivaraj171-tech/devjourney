import math

from lab import viz

from basics.dot import angle_between


def check(a, b, want):
    got = angle_between(a, b)
    assert abs(got - want) < 1e-4, f"between {a} and {b} should be {want} degrees, got {got:.1f}"


def test_right_angle():
    check((1, 0), (0, 1), 90)


def test_opposite_ways():
    check((1, 0), (-1, 0), 180)


def test_two_links_in_line():
    check((0.5, 0), (0.4, 0), 0)


def test_real_links_at_60_degrees():
    a = math.radians(60)
    check((0.5, 0), (0.4 * math.cos(a), 0.4 * math.sin(a)), 60)


def test_in_millimetres():
    check((500, 0), (400, 400), 45)


def test_chart_against_the_real_angle():
    real = list(range(0, 181, 5))
    got = [angle_between((0.5, 0), (0.4 * math.cos(math.radians(d)), 0.4 * math.sin(math.radians(d)))) for d in real]
    viz.chart("angle", real, got, label="your code", x_label="real angle (degrees)", y_label="degrees", title="Elbow angle, 0.5 m and 0.4 m links")
    viz.chart("angle", real, real, label="right answer")
    worst = max(abs(g - r) for g, r in zip(got, real))
    assert worst < 1e-4, f"the worst angle should be 0 degrees off, got {worst:.0f}"
