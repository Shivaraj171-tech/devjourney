from lab import viz

from cloud.strays import drop_strays

BOX = [(0.01 * i, 0.01 * j, 0.85) for i in range(12) for j in range(10)]
SCREW = [(0.42 + 0.008 * i, 0.05 + 0.008 * j, 0.99) for i in range(3) for j in range(2)]
AIR = [(0.125, 0.012 * k, 0.87 + 0.01 * (5 * k % 12)) for k in range(9)]


def test_the_air_is_empty():
    got = drop_strays(BOX + SCREW + AIR)
    everything = BOX + SCREW + AIR
    viz.points("side", [(x, 1 - z) for x, _, z in everything], labels=[p in got for p in everything], classes=("thrown away", "kept"), x_label="m to the right", y_label="m above the table", title="Seen from the side")
    left = [p for p in AIR if p in got]
    assert not left, f"{len(left)} of {len(AIR)} points still hang in the air"


def test_the_screw_stays():
    got = drop_strays(BOX + SCREW + AIR)
    assert all(p in got for p in SCREW), f"only {sum(p in got for p in SCREW)} of {len(SCREW)} points of the screw are left"


def test_the_box_stays_whole():
    got = drop_strays(BOX + SCREW)
    assert all(p in got for p in BOX), "the box has lost points"


def test_a_point_is_no_company_for_itself():
    three = [(0.0, 0.0, 1.0), (0.01, 0.0, 1.0), (0.0, 0.01, 1.0)]
    assert drop_strays(three, 0.02, 3) == [], "each of the three has only two others"
    assert len(drop_strays(three, 0.02, 2)) == 3


def test_nothing_in_nothing_out():
    assert drop_strays([]) == []
