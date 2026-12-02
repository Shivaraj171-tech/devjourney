"""Speed rules: how fast Grabby may swing a box, in degrees per second.

Written by Tomás before he moved to the vision team.
"""

FRAGILE = {
    "GLASS": 5,  # degrees per second
    "EGGS": 8,
}
NORMAL_SPEED = 20  # degrees per second
HEAVY_BOX = 3000  # grams


def fragile_speed(label):
    """The slow speed for a fragile box, or 0 if the label is not fragile.

    Labels are not case-sensitive: "glass" works the same as "GLASS".
    """
    return FRAGILE.get(label.upper(), 0)


def pick_speed(label, weight_g):
    """How fast Grabby may swing this box, in degrees per second.

    An empty scale (0 g or less) means nothing is held: don't move.
    Fragile boxes move at their own slow speed, whatever they weigh.
    Heavy boxes (3000 g or more) move at two thirds of the normal speed, rounded down.
    """
    if weight_g <= 0:
        return 0
    slow = fragile_speed(label)
    if slow > 0:
        return slow
    if weight_g >= HEAVY_BOX:
        return NORMAL_SPEED * 2 // 3
    return NORMAL_SPEED
