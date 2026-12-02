"""Grip scores for Grabby's suction cups.

scores is a list of whole-number grip scores (1 to 5) from test picks
with a cup, for example [5, 4, 4]. A cup fitted today has no scores yet: [].
"""


def average_grip(scores):
    """Return the average grip score, rounded to one decimal place."""
    return round(sum(scores) / len(scores), 1)


def grip_label(scores):
    """Return the label shown next to a cup on Grabby's screen.

    For example 'Grip 4.3 (3 tests)'.
    Cups with no scores yet show 'New cup' instead.
    """
    average = average_grip(scores)
    if len(scores) == 0:
        return "New cup"
    return f"Grip {average} ({len(scores)} tests)"
