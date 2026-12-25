"""Checks for the night-shift project."""

import math

import bench
import shift
from lab import viz

Q = (1.0, -1.4, -0.9, 0.3)


def need(name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(shift, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


def moves(q, joint_speeds, place=4):
    """The speed of a place of the arm at these joint speeds."""
    return [sum(a * b for a, b in zip(row, joint_speeds)) for row in bench.jacobian(q, place)]


def gap(q):
    return min(math.dist(bench.joints(q)[place], bench.POST) for place in (2, 3))


def poses(laps):
    way = need("night")(laps)
    want = round(laps * bench.LAP / bench.DT) + 1
    assert len(way) == want, f"{laps} laps are {want - 1} steps, and with the start {want} poses. Got {len(way)}"
    return way


def test_least_moves_the_hand():
    got = need("least")(bench.jacobian(Q), (0.1, -0.05))
    assert len(got) == 4, f"four joints, got {len(got)} speeds"
    assert math.dist(moves(Q, got), (0.1, -0.05)) < 1e-9, f"asked for (0.10, -0.05) m/s, the hand gets {[round(s, 3) for s in moves(Q, got)]}"


def test_least_is_the_least():
    J = bench.jacobian(Q)
    got = need("least")(J, (0.1, -0.05))
    # The solution with the least motion has no part along any self-motion.
    for i, j, k in ((0, 1, 2), (1, 2, 3)):
        (a, b, c), (d, e, f) = ([row[i], row[j], row[k]] for row in J)
        still = [0.0] * 4
        still[i], still[j], still[k] = b * f - c * e, c * d - a * f, a * e - b * d
        part = sum(g * s for g, s in zip(got, still))
        assert abs(part) < 1e-9, "other joint speeds do the same for the hand with less motion"


def test_wish_goes_home():
    q = [h + 0.1 for h in bench.HOME]
    if gap(q) < bench.NEAR:  # look at the pull alone
        old, bench.POST = bench.POST, (-5.0, -5.0)
        try:
            got = need("wish")(q)
        finally:
            bench.POST = old
    else:
        got = need("wish")(q)
    assert max(abs(g + 0.2) for g in got) < 1e-9, f"every joint is 0.1 past home and the pull is 2: expected -0.2 for each, got {[round(g, 2) for g in got]}"


def test_wish_avoids_the_post():
    q = bench.HOME
    x, y = bench.joints(q)[2]
    old, bench.POST = bench.POST, (x + 0.05, y)
    try:
        got = need("wish")(q)
        away = -moves(q, got, 2)[0]
    finally:
        bench.POST = old
    assert away > 0.05, f"the post is 5 cm to the right of place 2, which should move left. It moves at {away:.2f} m/s to the left"


def test_speeds_do_the_job():
    for q in (Q, bench.HOME, bench.START):
        got = moves(q, need("speeds")(q, (0.05, 0.1)))
        assert math.dist(got, (0.05, 0.1)) < 1e-9, f"asked for (0.05, 0.10) m/s, the hand gets {[round(s, 3) for s in got]}"


def test_the_wish_gives_way():
    got = need("speeds")(bench.START, (0.05, 0.1))
    fastest = max(abs(s) for s in got)
    assert fastest <= bench.FAST + 1e-9, f"one joint turns at {fastest:.2f} rad/s, {bench.FAST} is allowed"
    assert fastest > 0.7, f"the wish could be larger: the fastest joint only turns at {fastest:.2f} rad/s"


def test_the_pen_all_night():
    way = poses(4)
    off = max(math.dist(bench.joints(q)[4], bench.plan(k * bench.DT)[0]) for k, q in enumerate(way))
    assert off < 0.003, f"the pen is up to {off * 1000:.0f} mm beside the loop"


def test_the_post_stands():
    way = poses(4)
    viz.chart("gap", [k * bench.DT for k in range(0, len(way), 10)], [gap(q) * 100 for q in way[::10]], label="gap", hline=6, x_label="s", y_label="cm", title="From the arm's elbows to the middle of the post")
    late = min(gap(q) for q in way[round(1.0 / bench.DT):])
    assert late > 0.06, f"an elbow comes within {late * 100:.1f} cm of the middle of the post, 6 cm is needed"


def test_every_lap_the_same():
    way, lap = poses(6), round(bench.LAP / bench.DT)
    worst = max(abs(a - b) for k in range(lap) for a, b in zip(way[-1 - k], way[-1 - k - lap]))
    assert worst < math.radians(0.2), f"between the last two laps a joint differs by {math.degrees(worst):.1f} degrees"
