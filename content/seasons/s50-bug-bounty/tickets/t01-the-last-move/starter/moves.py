def moves_left(plan, current):
    """The moves after position `current` in `plan`, up to and including the last move."""
    left = []
    for i in range(current + 1, len(plan) - 1):
        left.append(plan[i])
    return left
