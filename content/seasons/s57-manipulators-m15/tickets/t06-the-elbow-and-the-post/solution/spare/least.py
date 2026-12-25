"""From a hand speed to joint speeds, with one joint to spare."""


def least(J, v):
    """The joint speeds that give the hand the speed v = (vx, vy), with the smallest sum of squares."""
    x, y = J
    xx, xy, yy = (sum(a * b for a, b in zip(p, q)) for p, q in ((x, x), (x, y), (y, y)))
    size = xx * yy - xy * xy
    along_x, along_y = (yy * v[0] - xy * v[1]) / size, (xx * v[1] - xy * v[0]) / size
    return [along_x * a + along_y * b for a, b in zip(x, y)]
