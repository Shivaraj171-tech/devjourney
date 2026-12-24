"""Checks for the past the posts project."""

import math

import cell
import way
from lab import viz


def need(module, name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(module, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


def deg(a, b):
    return math.radians(a), math.radians(b)


POST = [(0.30, 0.65, 0.04)]
TWO = [(0.30, 0.65, 0.04), (-0.62, 0.35, 0.04)]


def legal(w, start, goal, posts):
    """What is wrong with a way, or None. Looks at 60 poses per move."""
    if math.dist(w[0], start) > 1e-6 or math.dist(w[-1], goal) > 1e-6:
        return "it should go from start to goal"
    for a, b in zip(w, w[1:]):
        for k in range(61):
            q = tuple(u + k / 60 * (v - u) for u, v in zip(a, b))
            if any(v < lo - 1e-9 or v > hi + 1e-9 for v, lo, hi in zip(q, cell.LOW, cell.HIGH)):
                return f"the move from {a} to {b} passes a joint limit"
            pts = cell.joints(*q)
            for x, y, r in posts:
                for p, s in zip(pts, pts[1:]):
                    if any(math.dist((x, y), (p[0] + i / 20 * (s[0] - p[0]), p[1] + i / 20 * (s[1] - p[1]))) < r + cell.HALF_WIDTH for i in range(21)):
                        return f"the move from {a} to {b} touches the post at ({x}, {y})"
    return None


def play(start, goal, posts, draw=False):
    w = need(way, "find_way")(start, goal, posts)
    assert w, f"there is a way in this cell, but find_way returned {w!r}"
    ticks = need(way, "drive")(w)
    assert ticks, "drive should return a list of poses, got nothing"
    problem = cell.referee(ticks, start, goal, posts)
    if draw:
        viz.arm(ticks, (0.5, 0.4), marks=[(x, y, "post", False) for x, y, _ in posts], title="Your move, tick by tick",
                caption=problem or f"{(len(ticks) - 1) * cell.DT:.1f} seconds, no complaints")
    return problem


def test_touches_sees_both_links():
    touches = need(way, "touches")
    assert touches(*deg(65, 0), POST), "at (65, 0) degrees the forearm runs through the post"
    assert touches(*deg(0, 0), [(0.25, 0.05, 0.04)]), "this post stands against the upper arm"
    assert touches(*deg(36, 60), POST), "the forearm grazes the post here"


def test_touches_lets_free_poses_pass():
    touches = need(way, "touches")
    for q in (deg(20, 0), deg(65, 110), deg(120, 0)):
        assert not touches(*q, POST), f"the arm is free at {q}"
    assert not touches(*deg(0, 0), [(1.1, 0.0, 0.04)]), "this post stands beyond the hand"


def test_an_empty_cell():
    w = need(way, "find_way")(deg(18, 0), deg(120, 30), [])
    assert w and legal(w, deg(18, 0), deg(120, 30), []) is None, f"got {w!r}"


def test_a_way_past_one_post():
    start, goal = deg(18, 0), deg(110, 0)
    w = need(way, "find_way")(start, goal, POST)
    assert w, f"there is a way, but got {w!r}"
    problem = legal(w, start, goal, POST)
    assert problem is None, problem


def test_no_way_is_none():
    # A post beside the upper arm: no elbow angle gets the shoulder past it.
    got = need(way, "find_way")(deg(18, 0), deg(150, 0), [(0.0, 0.3, 0.04)])
    assert got is None, f"no way exists here, so expected None, got {len(got)} poses"


def test_drive_is_gentle():
    w = [deg(20, 0), deg(40, 60), deg(90, 60)]
    ticks = need(way, "drive")(w)
    assert ticks, "drive should return a list of poses, got nothing"
    problem = cell.referee(ticks, w[0], w[-1], [])
    assert problem is None, problem


def test_two_posts():
    problem = play(deg(18, 0), deg(162, 0), TWO, draw=True)
    assert problem is None, problem


def test_other_cells():
    for start, goal, posts in (
        (deg(30, -20), deg(120, 40), [(0.10, 0.75, 0.05)]),
        (deg(170, 0), deg(10, 0), [(-0.30, 0.65, 0.03), (0.60, 0.45, 0.04)]),
        (deg(45, 90), deg(100, -90), [(0.0, 0.70, 0.04)]),
    ):
        problem = play(start, goal, posts)
        assert problem is None, f"posts at {posts}: {problem}"
