"""Badges shown next to suction cups on Grabby's screen."""

from grabby.grip import average_grip

TRUSTED_MIN_TESTS = 5
TRUSTED_MIN_AVERAGE = 4.5


def is_trusted(scores):
    """Return True if a cup earns the "Trusted" badge, otherwise False.

    Only trusted cups pick up glass. scores is a list of grip scores
    (1 to 5), like in grabby/grip.py. A cup is trusted only when BOTH are true:
      - it has at least TRUSTED_MIN_TESTS scores (5), and
      - its average score is TRUSTED_MIN_AVERAGE (4.5) or higher.
    New cups with no scores are never trusted.
    """
    # `and` stops at the first False, so average_grip never sees an empty list.
    return len(scores) >= TRUSTED_MIN_TESTS and average_grip(scores) >= TRUSTED_MIN_AVERAGE
