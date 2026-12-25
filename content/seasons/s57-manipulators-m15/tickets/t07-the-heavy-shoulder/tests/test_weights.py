import math

from lab import viz

from spare.arm import jacobian, times
from spare.least import least
from spare.quiet import quiet
from spare.weights import least_weighted

Q = (0.6, -2.0, -2.0)
V = (0.04, 0.09)


def cost(speeds, costs):
    return sum(c * s * s for c, s in zip(costs, speeds))


def test_equal_costs_change_nothing():
    J = jacobian(Q)
    assert max(abs(a - b) for a, b in zip(least_weighted(J, V, (3, 3, 3)), least(J, V))) < 1e-9


def test_a_dear_joint_does_less():
    J = jacobian(Q)
    prices = [1, 2, 5, 10, 20, 50, 100]
    share = [abs(least_weighted(J, V, (p, 1, 1))[0]) for p in prices]
    viz.chart("shoulder", prices, share, label="joint 1", x_label="cost of joint 1", y_label="rad/s", title="How fast does the shoulder turn?")
    viz.chart("shoulder", [1, 100], [0, 0], label="at rest")
    assert all(b < a for a, b in zip(share, share[1:])), f"joint 1 should turn less the more it costs, got {[round(s, 3) for s in share]} rad/s"


def test_the_hand_gets_its_speed():
    J = jacobian(Q)
    got = times(J, least_weighted(J, V, (10, 1, 0.2)))
    assert math.dist(got, V) < 1e-9


def test_nothing_is_cheaper():
    J, costs = jacobian(Q), (10, 1, 0.2)
    got, n = least_weighted(J, V, costs), quiet(J)
    for k in (-0.3, -0.05, 0.05, 0.3):
        other = [g + k * s for g, s in zip(got, n)]
        assert cost(got, costs) < cost(other, costs), "other joint speeds do the same for the hand and cost less"
