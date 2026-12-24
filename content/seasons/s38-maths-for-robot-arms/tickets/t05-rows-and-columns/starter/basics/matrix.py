"""Matrices: small tables of numbers that move points."""


def apply(M, p):
    """The 2x2 matrix M (a list of two rows) times the point p."""
    x, y = p
    return (
        M[0][0] * x + M[1][0] * y,
        M[0][1] * x + M[1][1] * y,
    )
