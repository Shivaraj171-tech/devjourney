"""Choose where two fingers hold a part."""
import math


def inside_cone(push, inward, mu):
    into = push[0] * inward[0] + push[1] * inward[1]
    sideways = abs(push[0] * inward[1] - push[1] * inward[0])
    return into > 0 and sideways <= mu * into


def holds(a, b, mu):
    (ax, ay), a_in = a
    (bx, by), b_in = b
    push = (bx - ax, by - ay)
    back = (ax - bx, ay - by)
    return inside_cone(push, a_in, mu) and inside_cone(back, b_in, mu)


def squeeze(kg, mu):
    just_enough = kg * 9.81 / (2 * mu)
    return 2 * just_enough


def best_grip(contacts, centre, mu, opening):
    best, best_distance = None, math.inf
    for i, a in enumerate(contacts):
        for b in contacts[i + 1:]:
            if math.dist(a[0], b[0]) > opening or not holds(a, b, mu):
                continue
            middle = ((a[0][0] + b[0][0]) / 2, (a[0][1] + b[0][1]) / 2)
            distance = math.dist(middle, centre)
            if distance < best_distance:
                best, best_distance = (a, b), distance
    return best
