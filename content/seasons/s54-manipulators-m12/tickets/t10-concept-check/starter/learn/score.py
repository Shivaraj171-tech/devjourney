"""What a number of successful runs says about a copy."""
import math

Z = 1.96  # for 95 %


def likely(wins, runs):
    """(low, high): the range the true success rate probably lies in, from 0 to 1. No runs: (0, 1)."""
    if runs == 0:
        return 0.0, 1.0
    rate = wins / runs
    grow = 1 + Z ** 2 / runs
    middle = (rate + Z ** 2 / (2 * runs)) / grow
    half = Z * math.sqrt(rate * (1 - rate) / runs + Z ** 2 / (4 * runs ** 2)) / grow
    return middle - half, middle + half


def better(a, b):
    """"first", "second" or "can't tell". a and b are (wins, runs)."""
    (low_a, high_a), (low_b, high_b) = likely(*a), likely(*b)
    if low_a > high_b:
        return "first"
    if low_b > high_a:
        return "second"
    return "can't tell"
