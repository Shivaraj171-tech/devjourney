"""Keep the hand on a planned path."""
import math


def circle(centre, radius, seconds):
    """A plan: at time t it gives the place and the speed on a circle with this many seconds per lap."""
    turn = 2 * math.pi / seconds

    def plan(t):
        c, s = math.cos(turn * t), math.sin(turn * t)
        place = (centre[0] + radius * c, centre[1] + radius * s)
        return place, (-radius * turn * s, radius * turn * c)

    return plan


def speed_for(plan, t, hand, pull=5.0):
    """The speed to ask of the hand at time t. pull: how strongly it is drawn back to the plan, per second."""
    place, speed = plan(t)
    return tuple(v + pull * (p - h) for v, p, h in zip(speed, place, hand))
