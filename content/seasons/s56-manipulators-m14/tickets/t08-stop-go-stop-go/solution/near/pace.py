"""Stop for people, and go on when they have gone."""


def moving(gaps, stop=1.20, go=1.35):
    """For each measured distance: may the arm move? It begins at rest.

    Closer than `stop`: stand still. It only starts again when the person is further away than `go`.
    """
    out, on = [], False
    for gap in gaps:
        if gap < stop:
            on = False
        elif gap > go:
            on = True
        out.append(on)
    return out
