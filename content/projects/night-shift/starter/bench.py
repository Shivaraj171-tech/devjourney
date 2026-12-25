"""The arm of the night shift, its loop and the post. Read only. Metres, radians and seconds."""
import math

LINKS = (0.40, 0.35, 0.25, 0.20)
HOME = (1.06, -1.62, -0.85, 0.10)    # a pose we like
START = (0.94, -1.55, -1.21, 0.91)   # how the arm was left in the evening
POST = (0.40, 0.21)
NEAR = 0.20       # closer than this, the arm should move away from the post
PUSH = 40.0       # how hard, per second
PULL_HOME = 2.0   # per second
PULL = 5.0        # how strongly the hand is drawn to its plan, per second
FAST = 0.8        # no joint may turn faster, in rad/s
DT = 0.02
LAP = 5.0


def joints(q):
    """The places of the arm: 0 is the base, 4 the hand."""
    places, angle, x, y = [(0.0, 0.0)], 0.0, 0.0, 0.0
    for length, turn in zip(LINKS, q):
        angle += turn
        x, y = x + length * math.cos(angle), y + length * math.sin(angle)
        places.append((x, y))
    return places


def jacobian(q, place=4):
    """Two rows (x, y) of four numbers: how each joint moves this place of the arm."""
    all_places = joints(q)
    px, py = all_places[place]
    before = [all_places[i] if i < place else (px, py) for i in range(4)]
    return [[-(py - y) for _, y in before], [px - x for x, _ in before]]


def plan(t):
    """The place and the speed of the hand at time t: an oval, once around in LAP seconds."""
    x, y = joints(HOME)[4]
    turn = 2 * math.pi / LAP
    c, s = math.cos(turn * t), math.sin(turn * t)
    return (x - 0.12 + 0.12 * c, y + 0.08 * s), (-0.12 * turn * s, 0.08 * turn * c)
