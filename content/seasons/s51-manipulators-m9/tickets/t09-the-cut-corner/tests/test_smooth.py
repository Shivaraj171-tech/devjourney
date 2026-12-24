import math

from lab import viz

from plan.arm import POSTS, pose
from plan.shorten import shorten
from plan.smooth import is_free, smooth_way
from plan.tree import plan


def test_the_whole_module_in_one_move():
    way, _ = plan(pose(18, 0), pose(162, 0), POSTS)
    way = shorten(way, POSTS)
    curve, share = smooth_way(way, POSTS)
    for name, w in (("the plan", way), ("what the arm drives", curve)):
        viz.chart("ways", [math.degrees(q[0]) for q in w], [math.degrees(q[1]) for q in w], label=name,
                  x_label="shoulder (degrees)", y_label="elbow (degrees)", title="Planned and driven")
    viz.arm(curve, (0.5, 0.4), marks=[(x, y, "post", False) for x, y, _ in POSTS], title="What the arm drives", caption=f"corners rounded with share {share}")
    assert is_free(curve, POSTS), f"the rounded way (share {share}) goes through a post"


def test_round_as_much_as_possible():
    way = [pose(0, 0), pose(30, 60), pose(60, 0)]
    curve, share = smooth_way(way, [])
    assert share == 0.5, f"with no posts the corner can be fully rounded, got share {share}"


def test_other_ways_too():
    for seed in range(1, 5):
        way = shorten(plan(pose(18, 0), pose(162, 0), POSTS, seed=seed)[0], POSTS)
        curve, share = smooth_way(way, POSTS)
        assert is_free(curve, POSTS), f"seed {seed}: the rounded way (share {share}) goes through a post"


def test_a_blocked_way_is_refused():
    assert smooth_way([pose(0, 0), pose(120, 0)], POSTS) == (None, None), "a plan that hits a post has no smooth version"


def test_start_and_goal_stay():
    way = [pose(0, 0), pose(30, 60), pose(60, 0)]
    curve, _ = smooth_way(way, [])
    assert (curve[0], curve[-1]) == (way[0], way[-1])
