import random

from lab import viz

from see.blob import middle


def picture(boxes, seed=1, rows=30, cols=40):
    """A dark, noisy picture with bright boxes (left, top, width, height)."""
    rng = random.Random(seed)
    image = [[rng.randint(10, 60) for _ in range(cols)] for _ in range(rows)]
    for left, top, w, h in boxes:
        for v in range(top, top + h):
            for u in range(left, left + w):
                image[v][u] = rng.randint(180, 250)
    return image


def test_one_box():
    image = picture([(22, 8, 9, 6)])
    got = middle(image)
    mark = None if got is None else (round(got[1]), round(got[0]))
    viz.grid("picture", image, goal=mark, x_label="u (column)", y_label="v (row)", title="The picture, and the middle your code found")
    assert got is not None, "there is a bright box in this picture, got None"
    assert abs(got[0] - 26) < 1e-9 and abs(got[1] - 10.5) < 1e-9, f"the middle is at u = 26, v = 10.5, got {got}"


def test_a_single_pixel():
    image = [[0] * 6 for _ in range(4)]
    image[1][4] = 255
    assert middle(image) == (4, 1), f"row 1, column 4 is u = 4, v = 1, got {middle(image)}"


def test_an_empty_table():
    assert middle(picture([])) is None, "with nothing bright in the picture the answer is None"
    assert middle(picture([(3, 3, 4, 4)])) is not None, "and with a box in it, it isn't"


def test_the_limit():
    image = [[100, 100, 200, 100]]
    assert middle(image) == (2, 0), "only 200 is above 128"
    assert middle(image, limit=50) == (1.5, 0), "with a limit of 50 all four count"
