"""Survive a single wild reading."""


def calm(readings, n=5):
    """For each moment one value that stands for the last n readings, or for as many as there are."""
    out = []
    for k in range(len(readings)):
        window = sorted(readings[max(0, k - n + 1):k + 1])
        out.append(window[(len(window) - 1) // 2])
    return out
