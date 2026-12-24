"""Find a way past the posts and drive it: a search on a grid of poses, shortcuts, smooth moves."""
import math
from heapq import heappop, heappush

import cell

STEP = math.radians(6)
AIR = 0.01


def touches(q1, q2, posts):
    places = cell.joints(q1, q2)
    for x, y, r in posts:
        for a, b in zip(places, places[1:]):
            dx, dy = b[0] - a[0], b[1] - a[1]
            t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)))
            if math.dist((x, y), (a[0] + t * dx, a[1] + t * dy)) < r + cell.HALF_WIDTH:
                return True
    return False


def free(a, b, posts):
    n = max(1, math.ceil((0.9 * abs(b[0] - a[0]) + 0.4 * abs(b[1] - a[1])) / 0.01))
    return not any(touches(a[0] + k / n * (b[0] - a[0]), a[1] + k / n * (b[1] - a[1]), posts) for k in range(n + 1))


def find_way(start, goal, posts):
    fat = [(x, y, r + AIR) for x, y, r in posts]

    def pose(c):
        return start[0] + c[0] * STEP, start[1] + c[1] * STEP

    def inside(q):
        return all(lo <= v <= hi for v, lo, hi in zip(q, cell.LOW, cell.HIGH))

    queue, walked, parent = [(0, (0, 0))], {(0, 0): 0}, {}
    while queue:
        _, c = heappop(queue)
        here = pose(c)
        if max(abs(here[0] - goal[0]), abs(here[1] - goal[1])) <= STEP and free(here, goal, fat):
            way = [goal]
            while c != (0, 0):
                way.append(pose(c))
                c = parent[c]
            way = [start] + way[::-1]
            return shorten(way, fat)
        for d in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            n = (c[0] + d[0], c[1] + d[1])
            steps = walked[c] + 1
            if steps < walked.get(n, 1e9) and inside(pose(n)) and free(here, pose(n), fat):
                walked[n], parent[n] = steps, c
                heappush(queue, (steps + (abs(pose(n)[0] - goal[0]) + abs(pose(n)[1] - goal[1])) / STEP, n))
    return None


def shorten(way, posts):
    out, i = [way[0]], 0
    while i < len(way) - 1:
        j = len(way) - 1
        while j > i + 1 and not free(way[i], way[j], posts):
            j -= 1
        out.append(way[j])
        i = j
    return out


def drive(way):
    ticks = [way[0]]
    for a, b in zip(way, way[1:]):
        far = max(abs(v - u) for u, v in zip(a, b))
        # The cubic peaks at 1.5 times the average speed and 6 / T^2 times the distance in acceleration.
        T = max(1.5 * far / (0.95 * cell.MAX_SPEED), math.sqrt(6 * far / (0.8 * cell.MAX_ACCEL)), 4 * cell.DT)
        n = math.ceil(T / cell.DT)
        for k in range(1, n + 1):
            s = 3 * (k / n) ** 2 - 2 * (k / n) ** 3
            ticks.append((a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1])))
    return ticks
