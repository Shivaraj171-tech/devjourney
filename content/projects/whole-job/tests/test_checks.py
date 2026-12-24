"""Checks for the whole job project."""

import math

import job
import world
from lab import viz


def need(module, name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(module, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


HOME, BOX, MARK = (0.5, 0.3), (0.65, -0.2), (0.1, 0.65)


def test_angles_reach_the_point():
    angles = need(job, "angles")
    for p in (HOME, BOX, MARK, (-0.3, 0.5)):
        q = angles(*p)
        assert q is not None, f"{p} is in reach, but got None"
        x, y = world.hand(*q)
        assert math.dist((x, y), p) < 1e-6, f"asked for {p}, the hand should be there, got ({x:.3f}, {y:.3f})"


def test_angles_say_when_it_is_too_far():
    angles = need(job, "angles")
    for p in ((0.95, 0.0), (0.05, 0.0)):
        got = angles(*p)
        assert got is None, f"{p} is out of reach: expected None, got {got}"


def test_glide_is_smooth_and_legal():
    glide = need(job, "glide")
    for a, b in ((HOME, BOX), (BOX, MARK)):
        path = glide(a, b)
        assert path is not None and len(path) > 2, f"expected a list of poses, got {path!r}"
        pts = [world.hand(*q) for q in path]
        assert math.dist(pts[0], a) < 1e-6 and math.dist(pts[-1], b) < 1e-6, f"it should go from {a} to {b}, got {pts[0]} to {pts[-1]}"
        length = math.dist(a, b)
        off = max(abs((x - a[0]) * (b[1] - a[1]) - (y - a[1]) * (b[0] - a[0])) / length for x, y in pts)
        assert off < 0.002, f"the hand should stay on the straight line, got {off * 1000:.0f} mm off"
        speeds = [math.dist(p, q) / world.DT for p, q in zip(pts, pts[1:])]
        assert max(speeds[0], speeds[-1]) < 0.2 * max(speeds), "it should start and end gently, got a jump at one end"
        fastest = max(abs(v - u) for p, q in zip(path, path[1:]) for u, v in zip(p, q)) / world.DT
        assert fastest <= world.MAX_SPEED, f"no joint should pass {world.MAX_SPEED} rad/s, got {fastest:.2f}"


def play(home, box, mark):
    ticks = need(job, "plan")(home, box, mark)
    assert ticks, "plan should return a list of ticks, got nothing"
    return ticks, world.play(ticks, box)


def test_box_ends_on_the_mark():
    ticks, report = play(HOME, BOX, MARK)
    viz.arm([[q1, q2] for q1, q2, _ in ticks], (0.5, 0.4), targets=report["boxes"], marks=[(*MARK, "mark")],
            title="Your pick and place (the target is the box)")
    assert report["problem"] is None, report["problem"]
    assert math.dist(report["boxes"][-1], MARK) < 0.005, f"the box should end at {MARK}, got {report['boxes'][-1]}"


def test_other_boxes_too():
    for box, mark in (((0.3, 0.6), (0.7, 0.2)), ((-0.2, 0.6), (0.6, -0.3)), ((0.55, 0.0), (0.4, 0.5))):
        _, report = play(HOME, box, mark)
        assert report["problem"] is None, f"box at {box}, mark at {mark}: {report['problem']}"
        assert math.dist(report["boxes"][-1], mark) < 0.005, f"the box should end at {mark}, got {report['boxes'][-1]}"


def test_the_arm_comes_home():
    ticks, _ = play(HOME, BOX, MARK)
    q1, q2, closed = ticks[-1]
    assert math.dist(world.hand(q1, q2), HOME) < 0.005, f"the hand should end at {HOME}, got {world.hand(q1, q2)}"
    assert not closed, "the gripper should end open"
