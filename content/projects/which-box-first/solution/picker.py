"""From one depth picture to a picking list. This file is yours."""
import math

import bench


def places(picture):
    return [((u - bench.CX) * z / bench.F, (v - bench.CY) * z / bench.F, z)
            for v, row in enumerate(picture) for u, z in enumerate(row) if z > 0]


def common_depth(points, within=0.005):
    """The depth that most points agree on."""
    depths = [p[2] for p in points]
    guess = max(depths[::10], key=lambda g: sum(abs(z - g) <= within for z in depths))
    agree = [z for z in depths if abs(z - guess) <= within]
    return sum(agree) / len(agree)


def table_depth(points):
    return common_depth(points)


def boxes(points, table):
    left = [p for p in points if table - p[2] > bench.LOW]
    out = []
    while left:
        heap = [left.pop()]
        for p in heap:
            near = [q for q in left if math.dist(p, q) <= bench.GAP]
            if near:
                heap += near
                taken = set(near)
                left = [q for q in left if q not in taken]
        out.append(heap)
    return [heap for heap in out if len(heap) >= bench.FEW]


def grip(heap, table):
    depth = common_depth(heap)
    top = [p for p in heap if abs(p[2] - depth) <= 0.008]
    x, y = sum(p[0] for p in top) / len(top), sum(p[1] for p in top) / len(top)
    sxx = sum((p[0] - x) ** 2 for p in top)
    syy = sum((p[1] - y) ** 2 for p in top)
    sxy = sum((p[0] - x) * (p[1] - y) for p in top)
    return x, y, table - depth, math.atan2(2 * sxy, sxx - syy) / 2


def picking_list(picture):
    points = places(picture)
    table = table_depth(points)
    return sorted((grip(heap, table) for heap in boxes(points, table)), key=lambda g: g[2], reverse=True)
