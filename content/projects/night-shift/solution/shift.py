"""The program for the night. This file is yours."""
import math

import bench


def least(J, v):
    x, y = J
    xx, xy, yy = (sum(a * b for a, b in zip(p, q)) for p, q in ((x, x), (x, y), (y, y)))
    size = xx * yy - xy * xy
    along_x, along_y = (yy * v[0] - xy * v[1]) / size, (xx * v[1] - xy * v[0]) / size
    return [along_x * a + along_y * b for a, b in zip(x, y)]


def wish(q):
    out = [bench.PULL_HOME * (h - a) for h, a in zip(bench.HOME, q)]
    for place in (2, 3):
        x, y = bench.joints(q)[place]
        dx, dy = x - bench.POST[0], y - bench.POST[1]
        gap = math.hypot(dx, dy)
        if 0 < gap < bench.NEAR:
            push = bench.PUSH * (bench.NEAR - gap) / gap
            row_x, row_y = bench.jacobian(q, place)
            out = [o + a * push * dx + b * push * dy for o, a, b in zip(out, row_x, row_y)]
    return out


def speeds(q, v):
    J = bench.jacobian(q)
    job, extra = least(J, v), wish(q)
    harm = least(J, [sum(a * b for a, b in zip(row, extra)) for row in J])
    extra = [e - h for e, h in zip(extra, harm)]
    factor = 1.0
    for j, e in zip(job, extra):
        if abs(j + e) > bench.FAST:
            factor = min(factor, max(0.0, (bench.FAST - abs(j)) / abs(e)))
    return [j + factor * e for j, e in zip(job, extra)]


def night(laps):
    way = [list(bench.START)]
    for k in range(round(laps * bench.LAP / bench.DT)):
        q = way[-1]
        place, speed = bench.plan(k * bench.DT)
        v = [s + bench.PULL * (p - h) for s, p, h in zip(speed, place, bench.joints(q)[4])]
        way.append([a + s * bench.DT for a, s in zip(q, speeds(q, v))])
    return way
