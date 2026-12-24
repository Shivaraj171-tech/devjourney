from lab import viz

from plan.arm import POSTS, pose
from plan.edge import between, move_is_free


def test_draw_the_long_move():
    a, b = pose(0, 0), pose(100, 0)
    viz.arm([between(a, b, k / 60) for k in range(61)], (0.5, 0.4), marks=[(x, y, "post", False) for x, y, _ in POSTS],
            title="Shoulder from 0 to 100 degrees", caption="your code says: " + ("free" if move_is_free(a, b, POSTS) else "hits a post"))
    assert move_is_free(a, b, POSTS) is False, "this move goes right through the post at (0.30, 0.65)"


def test_a_free_move():
    assert move_is_free(pose(0, 100), pose(50, 100), POSTS) is True, "with the elbow folded this move is free"


def test_a_short_move():
    assert move_is_free(pose(20, 0), pose(24, 0), POSTS) is True


def test_there_and_back_agree():
    for q2 in range(-100, 101, 20):
        there, back = move_is_free(pose(0, q2), pose(170, q2), POSTS), move_is_free(pose(170, q2), pose(0, q2), POSTS)
        assert there == back, f"elbow {q2}: the way there says {there}, the way back says {back}"


def test_only_the_elbow_moves():
    assert move_is_free(pose(110, -110), pose(110, 0), [(0.0, 0.75, 0.02)]) is False, "the forearm swings through a thin post"


def test_half_a_turn_past_a_thin_post():
    assert move_is_free(pose(0, 0), pose(180, 0), [(0.318, 0.624, 0.02)]) is False, "half a turn goes through this post, 4 cm across"


def test_standing_still():
    assert move_is_free(pose(30, 30), pose(30, 30), []) is True
