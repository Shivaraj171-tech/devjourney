from grip import grip_newtons


def test_a_real_tag_adds_its_extra():
    got = grip_newtons(30, "WET")
    assert got == 40, f"30 N with WET should be 40 N, got {got}"


def test_a_mistyped_tag_adds_nothing():
    got = grip_newtons(30, "WETT")
    assert got == 30, f"an unknown tag should leave 30 N as 30 N, got {got}"


def test_an_empty_tag_adds_nothing():
    got = grip_newtons(12, "")
    assert got == 12, f"no tag should leave 12 N as 12 N, got {got}"
