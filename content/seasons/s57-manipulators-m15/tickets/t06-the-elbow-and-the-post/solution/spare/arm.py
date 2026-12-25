"""The arm on the table: three links in a plane, seen from above. Read only. Metres and radians."""
import math

LINKS = (0.5, 0.4, 0.3)


def joints(q):
    """The places of the base, both elbows and the hand."""
    places, angle, x, y = [(0.0, 0.0)], 0.0, 0.0, 0.0
    for length, turn in zip(LINKS, q):
        angle += turn
        x, y = x + length * math.cos(angle), y + length * math.sin(angle)
        places.append((x, y))
    return places


def hand(q):
    return joints(q)[3]


def jacobian(q, place=3):
    """Two rows (x, y) of three numbers: how each joint moves the hand. place=2 asks for the second elbow instead."""
    all_places = joints(q)
    px, py = all_places[place]
    before = [all_places[i] if i < place else (px, py) for i in range(3)]
    return [[-(py - y) for _, y in before], [px - x for x, _ in before]]


def times(J, speeds):
    """J times the joint speeds: the speed of the place J belongs to."""
    return [sum(a * b for a, b in zip(row, speeds)) for row in J]


def turned(q, speeds, dt):
    """The joint angles a moment later."""
    return [a + s * dt for a, s in zip(q, speeds)]
