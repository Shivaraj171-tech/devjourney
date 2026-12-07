import math

from lab import viz

from grabby.arm import L1, L2, elbow, forward

REAL = (0.5, 0.4)  # Grabby's real link lengths, metres


def close_to(got, want, tolerance=0.005):
    return abs(got[0] - want[0]) <= tolerance and abs(got[1] - want[1]) <= tolerance


def show(name, q1_deg, q2_deg):
    """Draw the REAL arm moving to this pose, with a cross where YOUR forward() says the tip is."""
    frames, ghost = [], []
    for i in range(31):
        a, b = math.radians(q1_deg * i / 30), math.radians(q2_deg * i / 30)
        frames.append([a, b])
        ghost.append(forward(a, b))
    viz.arm(frames, REAL, name=name, title=f"q1 = {q1_deg} degrees, q2 = {q2_deg} degrees", ghost=ghost,
            caption="The arm is the real one. The cross is where your forward() says the tip is: they should meet.")


def check(q1_deg, q2_deg, want):
    got = forward(math.radians(q1_deg), math.radians(q2_deg))
    assert close_to(got, want), (
        f"at q1 = {q1_deg} and q2 = {q2_deg} degrees the tip is at ({want[0]:.3f}, {want[1]:.3f}), "
        f"your forward() says ({got[0]:.3f}, {got[1]:.3f})")


def test_link_lengths_match_grabby():
    assert (L1, L2) == REAL, f"Grabby's links are 0.5 m and 0.4 m long, the code says L1 = {L1}, L2 = {L2}"


def test_elbow_point():
    got = elbow(math.radians(90))
    assert close_to(got, (0.0, 0.5)), f"with q1 = 90 degrees the elbow is at (0.000, 0.500), elbow() says ({got[0]:.3f}, {got[1]:.3f})"


def test_straight_out():
    check(0, 0, (0.9, 0.0))


def test_pointing_up():
    show("pointing up", 90, 0)
    check(90, 0, (0.0, 0.9))


def test_elbow_bent_up():
    show("elbow bent", 0, 90)
    check(0, 90, (0.5, 0.4))


def test_both_joints_bent():
    show("both bent", 90, 90)
    check(90, 90, (-0.4, 0.5))


def test_the_textbook_pose():
    show("30 and 60", 30, 60)
    check(30, 60, (0.25 * math.sqrt(3), 0.65))
