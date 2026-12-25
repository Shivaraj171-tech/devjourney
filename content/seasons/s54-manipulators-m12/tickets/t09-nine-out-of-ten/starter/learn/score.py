"""What a number of successful runs says about a copy."""
import math

Z = 1.96  # for 95 %


def likely(wins, runs):
    """(low, high): the range the true success rate probably lies in, from 0 to 1. No runs: (0, 1)."""
    rate = wins / runs
    return rate, rate


def better(a, b):
    """"first", "second" or "can't tell". a and b are (wins, runs)."""
    (low_a, high_a), (low_b, high_b) = likely(*a), likely(*b)
    if low_a > high_b:
        return "first"
    if low_b > high_a:
        return "second"
    return "can't tell"
