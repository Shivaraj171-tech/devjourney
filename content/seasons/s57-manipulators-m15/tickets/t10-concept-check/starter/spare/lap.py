"""Drive a path, and keep the arm in a pose it knows."""
from spare.arm import hand, jacobian, turned
from spare.follow import speed_for
from spare.wish import with_wish


def lap(q, plan, seconds, home=None, pull=2.0, dt=0.01):
    """Follow the plan for this many seconds and return the joint angles at every moment, the start included.

    home: a pose to return to. The wish pulls each joint towards it, `pull` times the difference per second.
    Without a home there is no wish.
    """
    way = [list(q)]
    for k in range(round(seconds / dt)):
        now = way[-1]
        wish = [pull * (h - a) for h, a in zip(home, now)] if home else [0.0, 0.0, 0.0]
        speeds = with_wish(jacobian(now), speed_for(plan, k * dt, hand(now)), wish)
        way.append(turned(now, speeds, dt))
    return way
