from moves import moves_left

PLAN = ["reach", "grip", "lift", "place"]


def test_from_the_start_every_move_is_left():
    got = moves_left(PLAN, 0)
    assert got == ["grip", "lift", "place"], f"after reaching, expected grip, lift, place, got {got}"


def test_one_move_before_the_end_only_place_is_left():
    got = moves_left(PLAN, 2)
    assert got == ["place"], f"after the lift only place is left, got {got}"


def test_after_placing_nothing_is_left():
    got = moves_left(PLAN, 3)
    assert got == [], f"once the box is placed nothing is left, got {got}"
