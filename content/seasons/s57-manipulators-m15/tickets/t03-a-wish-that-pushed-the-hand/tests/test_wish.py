import math

from lab import viz

from spare.arm import hand, jacobian, times, turned
from spare.least import least
from spare.quiet import quiet
from spare.wish import with_wish

START = (1.5, -1.8, 1.0)
WISH = [0.4, 0.0, 0.0]


def test_the_hand_does_its_job():
    J = jacobian(START)
    got = times(J, with_wish(J, (0.1, 0.0), WISH))
    assert math.dist(got, (0.1, 0.0)) < 1e-9, f"asked for (0.10, 0.00) m/s, the hand moves at ({got[0]:.2f}, {got[1]:.2f})"


def test_the_pen_stays_on_the_line():
    q, way = list(START), []
    for _ in range(1000):
        way.append(hand(q))
        q = turned(q, with_wish(jacobian(q), (0.1, 0.0), WISH), 0.001)
    x0, y0 = way[0]
    viz.chart("line", [(x - x0) * 100 for x, _ in way], [(y - y0) * 100 for _, y in way], label="the pen", x_label="cm along the line", y_label="cm beside it", title="The hand draws a line, the elbow has a wish")
    viz.chart("line", [0, 10], [0, 0], label="the line")
    off = max(abs(y - y0) for _, y in way)
    assert off < 0.001, f"the pen is {off * 100:.0f} cm beside the line"


def test_the_wish_is_not_ignored():
    J = jacobian(START)
    with_it, without = with_wish(J, (0.1, 0.0), WISH), least(J, (0.1, 0.0))
    n = quiet(J)
    want = sum(w * k for w, k in zip(WISH, n))
    got = sum((a - b) * k for a, b, k in zip(with_it, without, n))
    assert abs(want) > 0.05 and abs(got - want) < 1e-9, "all of the wish that doesn't disturb the hand should remain"


def test_a_harmless_wish_is_granted_in_full():
    J = jacobian(START)
    wish = [0.3 * k for k in quiet(J)]
    got = with_wish(J, (0.0, 0.0), wish)
    assert max(abs(a - b) for a, b in zip(got, wish)) < 1e-9
