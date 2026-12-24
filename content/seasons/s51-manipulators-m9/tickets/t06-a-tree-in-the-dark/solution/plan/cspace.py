"""Configuration space: every pose of the arm on one map."""
from plan.arm import pose
from plan.touch import hits

STEP = 6  # degrees per square
ROWS, COLS = 39, 31  # elbow -114 to 114 degrees, shoulder 0 to 180 degrees
ELBOW_MIN = -114


def angles_of(row, col):
    """The pose in the middle of a square: (q1, q2) in radians."""
    return pose(col * STEP, ELBOW_MIN + row * STEP)


def pose_map(posts):
    """ROWS lists of COLS numbers: 1 where the arm touches a post, 0 where it is free."""
    grid = []
    for row in range(ROWS):
        line = []
        for col in range(COLS):
            line.append(1 if hits(angles_of(row, col), posts) else 0)
        grid.append(line)
    return grid
