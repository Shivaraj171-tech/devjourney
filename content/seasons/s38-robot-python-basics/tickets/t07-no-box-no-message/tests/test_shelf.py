from grabby.shelf import find_slot, pick_message


def check(label, expected):
    result = pick_message(label)
    assert result == expected, f"pick_message({label!r}) should be {expected!r}, got {result!r}"


def test_a_box_on_the_shelf():
    check("bolts", "Picking bolts from slot A1")
    check("washers", "Picking washers from slot B1")


def test_a_box_that_is_not_there():
    check("springs", "No box labelled springs on the shelf")


def test_find_slot_still_says_none_for_a_missing_box():
    assert find_slot("springs") is None, "find_slot should keep handing back None for a missing label"
