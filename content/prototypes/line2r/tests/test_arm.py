import math

from lab import viz

from grabby.arm import STEPS, forward, inverse, line

REAL = (0.5, 0.4)  # Grabby's real link lengths, metres
A, B = (0.7, 0.1), (0.1, 0.7)  # the glue line on the box lid


def real_tip(q):
    """Where the REAL arm's hand is for these angles (not using your code)."""
    q1, q2 = q
    return (REAL[0] * math.cos(q1) + REAL[1] * math.cos(q1 + q2), REAL[0] * math.sin(q1) + REAL[1] * math.sin(q1 + q2))


def off_line(p, a, b):
    """How far point p is from the straight line through a and b, in metres."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    return abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / math.hypot(dx, dy)


def drive(waypoints, per=10):
    """Grabby's controller turns both joints evenly from one waypoint to the next."""
    poses = [waypoints[0]]
    for qa, qb in zip(waypoints, waypoints[1:]):
        poses += [(qa[0] + (qb[0] - qa[0]) * k / per, qa[1] + (qb[1] - qa[1]) * k / per) for k in range(1, per + 1)]
    return poses


def run_line(name, a, b, **kw):
    """Ask YOUR line() for waypoints, drive the real arm through them, and draw it."""
    waypoints = list(line(a, b, **kw))
    assert len(waypoints) >= 2, f"line() returned {len(waypoints)} waypoints; it needs at least the start and the end"
    poses = drive(waypoints)
    viz.arm(poses, REAL, name=name, title=f"From ({a[0]}, {a[1]}) to ({b[0]}, {b[1]})", target=b,
            marks=[(a[0], a[1], "A"), (b[0], b[1], "B")] + [(*real_tip(q), "") for q in waypoints[1:-1]],
            caption="The dots are your waypoints. Between them the controller turns both joints evenly. The trail should be a straight line.")
    return waypoints, poses


def test_forward_and_inverse_are_given():
    got = forward(math.radians(30), math.radians(60))
    assert abs(got[0] - 0.25 * math.sqrt(3)) < 1e-9 and abs(got[1] - 0.65) < 1e-9, "forward() was changed: put it back"
    q = inverse(0.6, 0.3)
    assert abs(real_tip(q)[0] - 0.6) < 1e-9 and abs(real_tip(q)[1] - 0.3) < 1e-9, "inverse() was changed: put it back"


def test_starts_on_a_and_ends_on_b():
    waypoints, _ = run_line("glue line", A, B)
    for name, q, want in (("first", waypoints[0], A), ("last", waypoints[-1], B)):
        got = real_tip(q)
        assert math.dist(got, want) <= 0.0005, f"the {name} waypoint puts the hand at ({got[0]:.3f}, {got[1]:.3f}), not on ({want[0]}, {want[1]})"


def test_steps_gives_steps_plus_one_waypoints():
    n = len(line(A, B, steps=4))
    assert n == 5, f"line(a, b, steps=4) should give 5 waypoints (both ends and 3 in between), got {n}"


def test_every_waypoint_is_on_the_line():
    for i, q in enumerate(line(A, B)):
        p = real_tip(q)
        d = off_line(p, A, B)
        assert d <= 0.0005, f"waypoint {i} puts the hand at ({p[0]:.3f}, {p[1]:.3f}), {d * 1000:.1f} mm off the line"


def test_waypoints_are_evenly_spaced():
    tips = [real_tip(q) for q in line(A, B)]
    assert len(tips) >= 3, f"line() returned {len(tips)} waypoints; it needs the start, the end and points in between"
    gaps = [math.dist(p, r) for p, r in zip(tips, tips[1:])]
    assert max(gaps) - min(gaps) <= 0.001, f"the gaps between waypoints run from {min(gaps) * 1000:.0f} mm to {max(gaps) * 1000:.0f} mm: make them even"


def test_hand_stays_within_1_mm_between_waypoints():
    _, poses = run_line("glue line", A, B)
    worst = max(off_line(real_tip(q), A, B) for q in poses)
    assert worst <= 0.001, (
        f"between waypoints the hand wanders up to {worst * 1000:.1f} mm from the line (STEPS = {STEPS}); "
        "the glue must stay within 1 mm")


def test_another_line():
    a, b = (0.3, -0.4), (0.3, 0.5)
    _, poses = run_line("upright line", a, b)
    worst = max(off_line(real_tip(q), a, b) for q in poses)
    assert worst <= 0.001, f"on the line from {a} to {b} the hand wanders up to {worst * 1000:.1f} mm"


def test_line_through_the_base_is_refused():
    try:
        line((0.5, 0.0), (-0.5, 0.0))
    except ValueError:
        return
    raise AssertionError("the line from (0.5, 0) to (-0.5, 0) passes through Grabby's base, closer than 0.1 m, so line() should raise ValueError")
