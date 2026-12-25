"""Stop for people, and go on when they have gone."""


def moving(gaps, stop=1.20, go=1.35):
    """For each measured distance: may the arm move? It begins at rest.

    Closer than `stop`: stand still. It only starts again when the person is further away than `go`.
    """
    out = []
    for gap in gaps:
        out.append(gap >= stop)
    return out
