"""Two answers to the same question."""
import math


def blend(a, spread_a, b, spread_b):
    """(value, spread) from two readings of the same thing and how much each of them trembles."""
    share = spread_a ** 2 / (spread_a ** 2 + spread_b ** 2)
    value = (1 - share) * a + share * b
    return value, math.hypot((1 - share) * spread_a, share * spread_b)
