"""The shelf map: every box on the shelves, grouped by shelf, for the new shelf screen.

A map is a dictionary {shelf: list of boxes}, and every box is a dictionary
with its "label", its "weight" in grams and "fragile" (True/False).

Written by Byte 🤖.
"""

SHELVES = {
    "top": [
        {"label": "bolts", "weight": 1250, "fragile": False},
        {"label": "glass_jars", "weight": 1050, "fragile": True},
    ],
    "middle": [
        {"label": "nuts", "weight": 450, "fragile": False},
        {"label": "eggs", "weight": 350, "fragile": True},
    ],
    "bottom": [
        {"label": "bulbs", "weight": 299, "fragile": True},
    ],
}


def weight_of(shelves, label):
    """The weight in grams of the box with this label, or None if it isn't on the shelves."""
    for shelf in shelves:
        for box in shelves[shelf]:
            if box["label"] == label:
                return box["weight"]
    return None


def fragile_boxes(shelves):
    """The labels of every fragile box on the shelves, shelf by shelf,
    in shelf order. For SHELVES: ['glass_jars', 'eggs', 'bulbs']."""
    labels = []
    for shelf in shelves:
        for box in shelves[shelf]:
            if box["fragile"]:
                labels.append(box["label"])
    return labels
