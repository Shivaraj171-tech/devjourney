def count_picks(picks):
    """How many of each part: ["bolt", "nut", "bolt"] -> {'bolt': 2, 'nut': 1}."""
    counts = {}
    for part in picks:
        counts[part] = counts[part] + 1
    return counts
