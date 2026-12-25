from lab import viz

from cloud.heaps import heaps


def patch(x, y, nx, ny, z=0.9):
    """A flat top with a point every centimetre."""
    return [(x + 0.01 * i, y + 0.01 * j, z) for i in range(nx) for j in range(ny)]


LONG = patch(0.0, 0.0, 30, 5)
SMALL = patch(0.0, 0.08, 2, 2) + patch(0.04, 0.08, 2, 2) + patch(0.08, 0.08, 2, 2)


def test_three_small_parts():
    got = heaps(SMALL, 0.02)
    assert len(got) == 3, f"three parts lie there, 3 cm apart. Got {len(got)} heaps"


def test_a_long_box_is_one_thing():
    got = heaps(LONG, 0.02)
    viz.points("top", [p[:2] for p in LONG], labels=[p in got[0] for p in LONG], classes=("other heaps", "the largest heap"), x_label="m", y_label="m", title="The long box from above")
    assert len(got) == 1, f"one box, but {len(got)} heaps"


def test_all_together_the_largest_first():
    got = heaps(SMALL + LONG, 0.02)
    assert [len(h) for h in got] == [150, 4, 4, 4], f"the heaps have {[len(h) for h in got]} points"


def test_beside_it_in_the_picture_and_far_below():
    low, high = patch(0.0, 0.0, 4, 4, z=0.95), patch(0.04, 0.0, 4, 4, z=0.80)
    assert len(heaps(low + high, 0.02)) == 2, "in the picture they touch, but one is 15 cm higher"


def test_no_point_gets_lost():
    got = heaps(LONG + SMALL, 0.02)
    assert sorted(p for h in got for p in h) == sorted(LONG + SMALL)
    assert heaps([], 0.02) == []
