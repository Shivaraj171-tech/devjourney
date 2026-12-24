"""A*: the shortest way across the map of poses."""
from heapq import heappop, heappush


def guess(cell, goal):
    """Steps still to go if nothing were in the way."""
    return abs(cell[0] - goal[0]) + abs(cell[1] - goal[1])


def shortest(grid, start, goal):
    """The squares (row, col) from start to goal, one step at a time, or None if there is no way.

    grid holds 1 for a blocked square. A step goes up, down, left or right.
    """
    queue = [(guess(start, goal), start)]
    walked = {start: 0}
    came_from = {}
    done = set()
    while queue:
        _, cell = heappop(queue)
        if cell == goal:
            way = [cell]
            while way[-1] != start:
                way.append(came_from[way[-1]])
            return way[::-1]
        if cell in done:
            continue
        done.add(cell)
        for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            nxt = (cell[0] + dr, cell[1] + dc)
            if not (0 <= nxt[0] < len(grid) and 0 <= nxt[1] < len(grid[0])) or grid[nxt[0]][nxt[1]]:
                continue
            steps = walked[cell] + 1
            if steps < walked.get(nxt, float("inf")):
                walked[nxt] = steps
                came_from[nxt] = cell
                heappush(queue, (steps + guess(nxt, goal), nxt))
    return None
