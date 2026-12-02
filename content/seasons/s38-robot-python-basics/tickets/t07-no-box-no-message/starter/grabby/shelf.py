"""The shelf: which slot holds each labelled box."""

SHELF = {"A1": "bolts", "A2": "nuts", "B1": "washers"}  # slot -> label


def find_slot(label):
    """The slot holding the box with this label, or None if no box has it."""
    for slot in SHELF:
        if SHELF[slot] == label:
            return slot
    return None


def pick_message(label):
    """What the screen says when someone asks Grabby for a box."""
    slot = find_slot(label)
    return "Picking " + label + " from slot " + slot
