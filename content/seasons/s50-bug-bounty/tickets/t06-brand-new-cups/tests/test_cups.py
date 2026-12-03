from cups import is_reliable


def test_a_good_cup_is_reliable():
    assert is_reliable(95, 100) is True, "95 good grips out of 100 is 95%: reliable"


def test_a_slipping_cup_is_not():
    assert is_reliable(80, 100) is False, "80 good grips out of 100 is 80%: not reliable"


def test_a_brand_new_cup_is_not_reliable():
    assert is_reliable(0, 0) is False, "no grips yet: not reliable (and don't crash)"
