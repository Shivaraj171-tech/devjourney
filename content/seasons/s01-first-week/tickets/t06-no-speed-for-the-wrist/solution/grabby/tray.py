"""The tray: Grabby carries boxes on a tray that holds at most 5000 g.

A tray is a list of box weights in grams, in the order they were loaded.
"""

TRAY_LIMIT = 5000  # grams


def tray_weight(weights):
    """The total weight of every box on the tray, in grams."""
    total = 0
    for w in weights:
        total = total + w
    return total


def overloaded(weights):
    """True when the boxes weigh more than the tray can hold."""
    return tray_weight(weights) > TRAY_LIMIT
