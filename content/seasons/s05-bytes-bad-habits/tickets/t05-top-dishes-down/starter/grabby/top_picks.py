"""'Top today' on the bench screen: the box labels Grabby picked most so far today.

counts is a dictionary {box label: how many Grabby picked today}, e.g.
{"bolts": 41, "washers": 30, "nuts": 30}.

Written by Byte 🤖.
"""


def top_picks(counts, n=3):
    """The n most picked labels as (label, count) tuples, most picked first.

    Labels with the same count go in A-Z order. For example:
      top_picks({"bolts": 41, "washers": 30, "nuts": 30})
      -> [("bolts", 41), ("nuts", 30), ("washers", 30)]
    """
    return sorted(counts, key=counts.get, reverse=True)[:n]


def top_banner(counts):
    """The banner, e.g. 'Top today: bolts (41), nuts (30), washers (30)'."""
    if not counts:
        return "Top today: no picks yet"
    parts = []
    for label, count in top_picks(counts):
        parts.append(f"{label} ({count})")
    return "Top today: " + ", ".join(parts)
