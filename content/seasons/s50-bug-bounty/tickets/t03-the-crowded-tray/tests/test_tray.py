from tray import add_to_tray


def test_a_new_tray_has_only_its_box():
    got = add_to_tray("nuts")
    assert got == ["nuts"], f"a new tray should be ['nuts'], got {got}"


def test_two_new_trays_are_separate():
    first = add_to_tray("bolts")
    second = add_to_tray("washers")
    assert second == ["washers"], f"the second new tray should be ['washers'], got {second}"
    assert first == ["bolts"], f"the first tray should still be ['bolts'], got {first}"


def test_an_existing_tray_keeps_its_boxes():
    got = add_to_tray("springs", ["hinges"])
    assert got == ["hinges", "springs"], f"expected ['hinges', 'springs'], got {got}"
