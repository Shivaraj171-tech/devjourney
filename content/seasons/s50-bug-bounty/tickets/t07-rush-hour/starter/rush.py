def busiest_hour(counts):
    """counts is a list of (hour, picks) pairs. Returns the hour with the most picks."""
    best_hour, best = None, -1
    for picks, hour in counts:
        if picks > best:
            best_hour, best = hour, picks
    return best_hour
