"""Find the bright box in a dark picture."""


def middle(image, limit=128):
    """The middle (u, v) of all pixels brighter than `limit`, or None if there are none.

    image: rows of numbers from 0 to 255. u counts columns, v counts rows.
    """
    count = across = down = 0
    for v, row in enumerate(image):
        for u, value in enumerate(row):
            if value > limit:
                count += 1
                across += u
                down += v
    if count == 0:
        return None
    return across / count, down / count
