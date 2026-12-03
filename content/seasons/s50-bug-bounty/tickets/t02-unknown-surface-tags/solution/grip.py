EXTRA_N = {"WET": 10, "DUSTY": 5}


def find_extra(tag):
    """The extra grip (in newtons) for a surface tag: 0 for a tag we don't have."""
    if tag in EXTRA_N:
        return EXTRA_N[tag]
    return 0


def grip_newtons(base, tag):
    return base + find_extra(tag)
