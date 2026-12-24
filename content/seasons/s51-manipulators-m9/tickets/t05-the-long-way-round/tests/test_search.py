from lab import viz

from plan.arm import POSTS
from plan.cspace import angles_of, pose_map
from plan.search import shortest

START, GOAL = (19, 3), (19, 27)


def test_between_the_posts():
    grid = pose_map(POSTS)
    way = shortest(grid, START, GOAL)
    viz.grid("map", grid, path=way, start=START, goal=GOAL, x_label="shoulder, 6 degrees per square", y_label="elbow, 6 degrees per square", title="Your way across the map")
    viz.arm([angles_of(*c) for c in way], (0.5, 0.4), marks=[(x, y, "post", False) for x, y, _ in POSTS], title="The same way, as a move")
    assert len(way) - 1 == 56, f"the shortest way has 56 steps, yours has {len(way) - 1}"


def test_never_on_black():
    grid = pose_map(POSTS)
    way = shortest(grid, START, GOAL)
    assert all(grid[r][c] == 0 for r, c in way), "the way crosses a black square"
    assert all(abs(a[0] - b[0]) + abs(a[1] - b[1]) == 1 for a, b in zip(way, way[1:])), "each step goes to a neighbour"


def test_an_empty_map():
    way = shortest([[0] * 8 for _ in range(6)], (0, 0), (5, 7))
    assert len(way) - 1 == 12, f"5 up and 7 across is 12 steps, got {len(way) - 1}"


def test_no_way():
    assert shortest([[0, 1, 0], [0, 1, 0]], (0, 0), (0, 2)) is None


def test_already_there():
    assert shortest([[0]], (0, 0), (0, 0)) == [(0, 0)]


def test_a_second_pair_of_poses():
    way = shortest(pose_map(POSTS), (24, 3), (14, 28))
    assert len(way) - 1 == 57, f"the shortest way has 57 steps, yours has {len(way) - 1}"
