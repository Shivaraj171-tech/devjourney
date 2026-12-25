import math

from lab import viz

from cloud.camera import H, W, picture
from cloud.points import closest, cloud

BOX = ((0.10, 0.25), (-0.05, 0.10), (0.85, 1.0))


def with_lid():
    """A box, and a polished lid that gives no answer."""
    seen = picture([BOX])
    for v in range(20, 30):
        for u in range(8, 20):
            seen[v][u] = 0.0
    return seen


def test_a_plain_table():
    points = cloud(picture([]))
    assert len(points) == W * H
    assert all(abs(z - 1.0) < 1e-9 for _, _, z in points)


def test_a_place_is_where_the_box_is():
    top = [p for p in cloud(picture([BOX])) if abs(p[2] - 0.85) < 1e-9]
    assert all(0.099 < x < 0.251 and -0.051 < y < 0.101 for x, y, _ in top), "the top of the box is somewhere else"


def test_nothing_is_at_the_lens():
    seen = with_lid()
    viz.grid("picture", seen, title="The picture: metres per pixel", x_label="u", y_label="v")
    gap = closest(cloud(seen))
    assert gap > 0.8, f"the nearest thing is said to be {gap * 100:.0f} cm away"


def test_a_pixel_without_an_answer_gives_no_place():
    points = cloud(with_lid())
    assert len(points) == W * H - 120, f"{W * H - 120} pixels have an answer, got {len(points)} places"


def test_a_blind_camera():
    assert cloud([[0.0, 0.0]]) == [] and closest([]) == math.inf
