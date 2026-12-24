"""A potential field: the goal pulls the hand, near posts push it away."""
import math

REACH = 0.18  # metres from a post's centre where its push begins
STRENGTH = 0.0015
STEP = 0.01  # metres per step


def push_from(hand, post):
    """The push of one post (x, y, radius) on the hand, as an arrow."""
    away = (hand[0] - post[0], hand[1] - post[1])
    d = math.hypot(*away)
    if d >= REACH:
        return 0.0, 0.0
    size = STRENGTH * (1 / d - 1 / REACH) / d ** 2
    return size * away[0] / d, size * away[1] / d


def follow(hand, goal, posts, max_steps=400):
    """Roll downhill. Returns (path, arrived)."""
    path = [hand]
    for _ in range(max_steps):
        fx, fy = goal[0] - hand[0], goal[1] - hand[1]
        if math.hypot(fx, fy) < STEP:
            return path, True
        for post in posts:
            px, py = push_from(hand, post)
            fx, fy = fx + px, fy + py
        size = math.hypot(fx, fy)
        if size < 1e-9:
            break
        hand = (hand[0] + STEP * fx / size, hand[1] + STEP * fy / size)
        path.append(hand)
    return path, False
