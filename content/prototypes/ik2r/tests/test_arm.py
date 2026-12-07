import math

from lab import viz

from grabby.arm import forward, inverse

REAL = (0.5, 0.4)  # Grabby's real link lengths, metres


def real_tip(q1, q2):
    """Where the REAL arm's hand is for these angles (not using your code)."""
    return (REAL[0] * math.cos(q1) + REAL[1] * math.cos(q1 + q2), REAL[0] * math.sin(q1) + REAL[1] * math.sin(q1 + q2))


def reach(name, target, **kw):
    """Ask YOUR inverse() for angles, drive the real arm there, and check the hand lands on the target."""
    q1, q2 = inverse(*target, **kw)
    frames = [[q1 * i / 30, q2 * i / 30] for i in range(31)]
    viz.arm(frames, REAL, name=name, title=f"Reach ({target[0]}, {target[1]})", target=target,
            caption="The arm moves to the angles your inverse() gave. The hand should end on the target.")
    got = real_tip(q1, q2)
    assert abs(got[0] - target[0]) <= 0.005 and abs(got[1] - target[1]) <= 0.005, (
        f"asked for ({target[0]:.3f}, {target[1]:.3f}): your angles q1 = {math.degrees(q1):.1f} and "
        f"q2 = {math.degrees(q2):.1f} degrees put the hand at ({got[0]:.3f}, {got[1]:.3f})")
    return q1, q2


def test_forward_is_given():
    got = forward(math.radians(30), math.radians(60))
    assert abs(got[0] - 0.25 * math.sqrt(3)) < 1e-9 and abs(got[1] - 0.65) < 1e-9, "forward() was changed: put it back"


def test_reach_a_box_on_the_right():
    reach("right", (0.6, 0.3))


def test_reach_a_box_on_the_left():
    reach("left", (-0.3, 0.5))


def test_reach_straight_up():
    reach("up", (0.0, 0.7))


def test_reach_behind_and_below():
    reach("behind", (-0.4, -0.45))


def test_default_elbow_bends_positive():
    q1, q2 = inverse(0.6, 0.3)
    assert q2 > 0, f"with the default elbow, q2 should be positive; your inverse() gives q2 = {math.degrees(q2):.1f} degrees"


def test_other_elbow_reaches_the_same_point():
    q1, q2 = reach("other elbow", (0.6, 0.3), elbow=-1)
    assert q2 < 0, f"with elbow=-1, q2 should be negative; your inverse() gives q2 = {math.degrees(q2):.1f} degrees"


def test_too_far_is_refused():
    for point in [(1.0, 0.0), (0.0, -0.95)]:
        try:
            inverse(*point)
        except ValueError:
            continue
        raise AssertionError(f"{point} is more than 0.9 m from the base, so inverse() should raise ValueError")


def test_too_close_is_refused():
    try:
        inverse(0.05, 0.0)
    except ValueError:
        return
    raise AssertionError("(0.05, 0.0) is closer than 0.1 m to the base, which Grabby cannot fold into: raise ValueError")
