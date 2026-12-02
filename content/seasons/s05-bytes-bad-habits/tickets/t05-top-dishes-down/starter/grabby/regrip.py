"""Regrip: what Grabby does when its suction cup doesn't hold a box.

When a grip fails, Grabby waits and tries again. Each wait is twice as long
as the one before, so the vacuum pump has time to recover.

Written by Byte 🤖. Version 1 never stopped (it froze cell 2 at 2 a.m.);
we fixed its hotfix.
"""


def retry_waits(max_wait):
    """The seconds to wait before each retry, in order.

    Start at 1 second and double every time: 1, 2, 4, 8, ...
    Keep going while the wait is max_wait seconds or less. For example:
      retry_waits(8)  -> [1, 2, 4, 8]
      retry_waits(10) -> [1, 2, 4, 8]
      retry_waits(0)  -> []  (Grabby is told not to wait at all)
    """
    waits = []
    wait = 1
    while wait <= max_wait:
        waits.append(wait)
        wait = wait * 2
    return waits


def total_wait(max_wait):
    """How many seconds a box can wait for a good grip in total before
    Grabby calls a person, e.g. total_wait(8) -> 15 (1 + 2 + 4 + 8)."""
    return sum(retry_waits(max_wait))
