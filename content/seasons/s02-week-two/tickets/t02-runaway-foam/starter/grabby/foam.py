"""Packing foam for the tray.

Before a trip, Grabby pads the boxes with foam weighing 10%, 15% or 20% of the boxes.
"""

from grabby.tray import tray_weight

FOAM_PERCENTS = [10, 15, 20]


def foam_weight(boxes_g, percent):
    """Return the foam weight in grams for a percent of the boxes' weight.

    percent is a whole number from FOAM_PERCENTS, like 15 for 15%.
    The weight is rounded down to whole grams.
    """
    return int(boxes_g * percent)


def weight_with_foam(weights, percent):
    """Return the tray's total weight in grams with the foam added.

    weights is the tray: a list of box weights in grams. The screen
    lists the boxes again afterwards, so the list itself must not change.
    """
    foam = foam_weight(tray_weight(weights), percent)
    weights.append(foam)
    return tray_weight(weights)
