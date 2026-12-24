"""Find the boxes in a picture and tell the arm where they are. One way to do it."""
import math

import camera


def patches(image):
    taken = set()
    found = []
    for v, row in enumerate(image):
        for u, value in enumerate(row):
            if value <= camera.LIMIT or (u, v) in taken:
                continue
            taken.add((u, v))
            todo, patch = [(u, v)], []
            while todo:
                a, b = todo.pop()
                patch.append((a, b))
                for n in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                    inside = 0 <= n[1] < len(image) and 0 <= n[0] < len(row)
                    if inside and n not in taken and image[n[1]][n[0]] > camera.LIMIT:
                        taken.add(n)
                        todo.append(n)
            found.append(patch)
    return found


def pose(patch):
    u = sum(p[0] for p in patch) / len(patch)
    v = sum(p[1] for p in patch) / len(patch)
    a = sum((p[0] - u) ** 2 for p in patch)
    b = sum((p[1] - v) ** 2 for p in patch)
    c = sum((p[0] - u) * (p[1] - v) for p in patch)
    return u, v, 0.5 * math.atan2(2 * c, a - b)


def place(u, v, hand, wrist):
    x = camera.OFFSET[0] + (u - camera.CX) * camera.DISTANCE / camera.F
    y = camera.OFFSET[1] - (v - camera.CY) * camera.DISTANCE / camera.F
    c, s = math.cos(wrist), math.sin(wrist)
    return hand[0] + c * x - s * y, hand[1] + s * x + c * y


def targets(image, hand, wrist):
    boxes = [p for p in patches(image) if len(p) >= camera.SPECK]
    out = []
    for patch in sorted(boxes, key=len, reverse=True):
        u, v, angle = pose(patch)
        out.append((*place(u, v, hand, wrist), wrist - angle))
    return out
