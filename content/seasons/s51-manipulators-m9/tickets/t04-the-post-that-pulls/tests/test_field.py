import math

from lab import viz

from plan.field import follow, push_from

POST = (0.4, 0.4, 0.04)
GOAL = (0.7, 0.5)


def nearest(path):
    return min(math.dist(p, POST[:2]) for p in path)


def test_the_push_points_away():
    x, y = push_from((0.3, 0.4), POST)
    assert x < 0 and abs(y) < 1e-12, f"the post is on the right, so the push should go left, got ({x:.2f}, {y:.2f})"


def test_no_push_from_far_away():
    assert push_from((0.0, 0.0), POST) == (0.0, 0.0)


def test_closer_pushes_harder():
    near, far = push_from((0.4, 0.33), POST)[1], push_from((0.4, 0.26), POST)[1]
    assert near < far < 0, f"both pushes go down, the closer one harder, got {near:.3f} and {far:.3f}"


def test_round_the_post():
    path, arrived = follow((0.1, 0.25), GOAL, [POST])
    ring = [(POST[0] + 0.04 * math.cos(k / 5), POST[1] + 0.04 * math.sin(k / 5)) for k in range(32)]
    viz.points("hand", path + ring, labels=[0] * len(path) + [1] * len(ring), classes=("the hand", "the post"),
               x_label="x (m)", y_label="y (m)", title="Pulled by the goal, pushed by the post")
    assert arrived, f"the hand should reach the goal, it stopped at ({path[-1][0]:.2f}, {path[-1][1]:.2f})"
    assert nearest(path) > 0.06, f"the hand came as close as {nearest(path):.3f} m to the post's centre"


def test_stuck_behind_the_post_and_honest_about_it():
    path, arrived = follow((0.1, 0.4), (0.7, 0.4), [POST])
    assert arrived is False, "exactly behind the post the arrows cancel, so this start can't arrive"
    assert path[-1][0] < POST[0] and nearest(path) > 0.06, f"it should wait in front of the post, not at ({path[-1][0]:.2f}, {path[-1][1]:.2f})"
