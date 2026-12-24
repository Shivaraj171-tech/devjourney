from lab import viz

from plan.arm import POSTS
from plan.cspace import COLS, ROWS, pose_map


def test_draw_the_map():
    grid = pose_map(POSTS)
    viz.grid("map", grid, x_label="shoulder, 6 degrees per square", y_label="elbow, 6 degrees per square", title="Every pose of the arm: 1 touches a post")
    black = sum(map(sum, grid))
    assert black == 136, f"136 of the {ROWS * COLS} poses touch a post, your map has {black}"


def test_no_posts_no_black():
    assert sum(map(sum, pose_map([]))) == 0, "without posts every pose is free"


def test_the_size_stays():
    grid = pose_map(POSTS)
    assert (len(grid), {len(r) for r in grid}) == (ROWS, {COLS}), f"the map should have {ROWS} rows of {COLS}"


def test_a_post_beside_the_shoulder_blocks_whole_columns():
    grid = pose_map([(0.3, 0.0, 0.04)])
    assert all(row[0] == 1 for row in grid), "a post 0.3 m along the x axis blocks shoulder 0 for every elbow angle"
    assert all(row[15] == 0 for row in grid[10:29]), "with the upper arm straight up it is free unless the elbow folds far"
