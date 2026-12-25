"""Least motion, when some joints cost more than others."""


def least_weighted(J, v, costs):
    """The joint speeds that give the hand the speed v with the smallest sum of cost · speed²."""
    x, y = J
    wx, wy = ([a * c for a, c in zip(row, costs)] for row in J)
    xx, xy, yy = (sum(a * b for a, b in zip(p, q)) for p, q in ((x, wx), (x, wy), (y, wy)))
    size = xx * yy - xy * xy
    along_x, along_y = (yy * v[0] - xy * v[1]) / size, (xx * v[1] - xy * v[0]) / size
    return [along_x * a + along_y * b for a, b in zip(wx, wy)]
