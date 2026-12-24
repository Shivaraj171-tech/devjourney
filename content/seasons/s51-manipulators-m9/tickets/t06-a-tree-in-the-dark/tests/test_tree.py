import math

from lab import viz

from plan.arm import POSTS, pose
from plan.edge import move_is_free
from plan.tree import BRANCH, grow, plan

START, GOAL = pose(18, 0), pose(162, 0)


def test_one_short_branch():
    tree = {(0.5, 0.0): None}
    new = grow(tree, (0.5, 1.0), [])
    assert new is not None, "with no posts the branch is free, so grow() should return the new pose"
    assert math.dist(new, (0.5, 0.25)) < 1e-9, f"0.25 rad towards the dart is (0.5, 0.25), got {new}"
    assert tree.get(new) == (0.5, 0.0), "store the new pose with the pose it grew from as its parent"


def test_a_near_dart_is_reached():
    assert math.dist(grow({(0.5, 0.0): None}, (0.6, 0.0), []) or (9, 9), (0.6, 0.0)) < 1e-9, "a dart 0.1 rad away is reached exactly"


def test_from_the_nearest_pose():
    tree = {(0.0, 0.0): None, (1.0, 0.0): (0.0, 0.0)}
    new = grow(tree, (1.0, 0.2), [])
    assert tree.get(new) == (1.0, 0.0), "the branch should start at (1, 0), which is nearest to the dart"


def test_a_blocked_branch_is_dropped():
    q, dart = pose(48, 0), pose(60, 0)
    tree = {q: None}
    assert grow(tree, dart, POSTS) is None and len(tree) == 1, "this branch runs into the post at (0.30, 0.65)"


def test_between_the_posts():
    way, tree = plan(START, GOAL, POSTS)
    poses = [(math.degrees(a), math.degrees(b)) for a, b in tree]
    on = set(way or [])
    viz.points("tree", poses[:600], labels=[q in on for q in list(tree)[:600]], classes=("the tree", "the way"),
               x_label="shoulder (degrees)", y_label="elbow (degrees)", title=f"{len(tree)} poses, grown at random")
    assert way, "no way found: does grow() add poses to the tree?"
    viz.arm(way, (0.5, 0.4), marks=[(x, y, "post", False) for x, y, _ in POSTS], title="The way it found")
    assert way[0] == START and math.dist(way[-1], GOAL) < 1e-9
    assert all(move_is_free(a, b, POSTS) for a, b in zip(way, way[1:])), "every branch on the way must be free"
    assert all(math.dist(a, b) <= BRANCH + 1e-9 for a, b in zip(way, way[1:])), f"no branch is longer than {BRANCH} rad"
