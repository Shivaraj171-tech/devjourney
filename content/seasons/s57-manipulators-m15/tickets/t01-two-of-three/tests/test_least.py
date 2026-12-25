import math

from lab import viz

from spare.arm import jacobian, times
from spare.least import least

V = (0.1, 0.0)


def size(speeds):
    return math.sqrt(sum(s * s for s in speeds))


def test_the_hand_moves_as_asked():
    for q in ((0.4, 1.0, 1.2), (0.6, 0.9, 0.8), (1.5, -1.8, 1.0)):
        J = jacobian(q)
        got = times(J, least(J, (0.05, -0.1)))
        assert math.dist(got, (0.05, -0.1)) < 1e-9, f"asked for (0.05, -0.1) m/s, the hand moves at ({got[0]:.3f}, {got[1]:.3f})"


def test_a_straight_elbow_is_no_problem():
    bends = [0.05 * k for k in range(1, 25)]
    fastest = [max(abs(s) for s in least(jacobian((0.4, bend, 1.2)), V)) for bend in bends]
    viz.chart("fastest", [math.degrees(b) for b in bends], fastest, label="fastest joint", x_label="first elbow (degrees)", y_label="rad/s", title="The hand moves at 10 cm/s")
    viz.chart("fastest", [0, 70], [0, 0], label="at rest")
    assert fastest[0] < 0.3, f"with a nearly straight elbow the fastest joint turns at {fastest[0]:.2f} rad/s, 0.25 is enough"
    least(jacobian((0.4, 0.0, 1.2)), V)  # quite straight: it must not fall over


def test_nothing_does_it_with_less():
    J = jacobian((0.6, 0.9, 0.8))
    got = least(J, V)
    (a, b, c), (d, e, f) = J
    still = [b * f - c * e, c * d - a * f, a * e - b * d]  # joint speeds that leave the hand where it is
    for k in (-3, -1, -0.1, 0.1, 1, 3):
        other = [g + k * s for g, s in zip(got, still)]
        assert size(got) < size(other), f"these speeds do the same for the hand with less motion: {[round(s, 3) for s in other]}"
