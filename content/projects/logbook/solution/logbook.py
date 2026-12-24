"""Grabby's logbook."""


def picked(log):
    count = 0
    for pick in log:
        if pick["ok"]:
            count += 1
    return count


def total_kg(log):
    grams = 0
    for pick in log:
        if pick["ok"]:
            grams += pick["grams"]
    return grams / 1000


def heaviest(log):
    best = None
    for pick in log:
        if pick["ok"] and (best is None or pick["grams"] > best["grams"]):
            best = pick
    if best is None:
        return None
    return best["box"]


def report(log):
    name = heaviest(log) or "none"
    return f"Picks: {picked(log)} of {len(log)}\nLifted: {total_kg(log):.1f} kg\nHeaviest: {name}"
