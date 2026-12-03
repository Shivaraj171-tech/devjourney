from picks import count_picks


def test_counts_each_part():
    got = count_picks(["bolt", "nut", "bolt"])
    assert got == {"bolt": 2, "nut": 1}, f"expected {{'bolt': 2, 'nut': 1}}, got {got}"


def test_one_pick():
    got = count_picks(["washer"])
    assert got == {"washer": 1}, f"expected {{'washer': 1}}, got {got}"


def test_no_picks_yet():
    got = count_picks([])
    assert got == {}, f"no picks means an empty dict, got {got}"
