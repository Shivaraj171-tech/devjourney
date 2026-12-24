import math

from lab import viz

from plan.arm import POSTS, pose
from plan.edge import move_is_free
from plan.shorten import shorten
from plan.tree import plan


def length(way):
    return sum(math.dist(a, b) for a, b in zip(way, way[1:]))


def test_with_nothing_in_the_way():
    zigzag = [pose(0, 0), pose(20, 30), pose(40, -30), pose(60, 0)]
    assert shorten(zigzag, []) == [zigzag[0], zigzag[-1]], "with no posts one straight move is enough"


def test_the_way_between_the_posts():
    way, _ = plan(pose(18, 0), pose(162, 0), POSTS)
    short = shorten(way, POSTS)
    for name, w in (("from the tree", way), ("yours", short)):
        viz.chart("ways", [math.degrees(q[0]) for q in w], [math.degrees(q[1]) for q in w], label=name,
                  x_label="shoulder (degrees)", y_label="elbow (degrees)", title="The way on the map of poses")
    viz.arm([tuple(a + k / 12 * (b - a) for a, b in zip(p, q)) for p, q in zip(short, short[1:]) for k in range(13)], (0.5, 0.4),
            marks=[(x, y, "post", False) for x, y, _ in POSTS], title="The shorter move")
    assert len(short) <= len(way) // 2, f"{len(way)} poses should become at most {len(way) // 2}, got {len(short)}"
    assert length(short) < length(way), "the way should get shorter"
    assert all(move_is_free(a, b, POSTS) for a, b in zip(short, short[1:])), "one of your jumps goes through a post"


def test_start_and_goal_stay():
    way, _ = plan(pose(18, 0), pose(162, 0), POSTS, seed=3)
    short = shorten(way, POSTS)
    assert (short[0], short[-1]) == (way[0], way[-1])
    assert len(short) < len(way), f"expected fewer than {len(way)} poses, got {len(short)}"


def test_a_single_pose():
    assert shorten([pose(10, 10)], POSTS) == [pose(10, 10)]
