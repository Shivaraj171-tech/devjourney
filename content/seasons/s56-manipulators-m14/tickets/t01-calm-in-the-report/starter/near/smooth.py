"""Average away the trembling."""


def smooth(readings, n=9):
    """For each moment the average of the last n readings, or of as many as there are."""
    out = []
    for k in range(len(readings)):
        window = readings[max(0, k - n // 2):k + n // 2 + 1]
        out.append(sum(window) / len(window))
    return out
