from grabby.tray import overloaded, tray_weight


def check(weights, expected):
    result = tray_weight(weights)
    assert result == expected, f"tray_weight({weights}) should be {expected} g, got {result} g"


def test_three_boxes():
    check([1200, 800, 1500], 3500)


def test_one_box():
    check([2000], 2000)


def test_empty_tray():
    check([], 0)


def test_this_afternoons_load_is_overloaded():
    assert overloaded([2500, 2500, 900]) is True, "2500 + 2500 + 900 is 5900 g, more than the 5000 g the tray holds"


def test_a_light_load_is_fine():
    assert overloaded([1000, 1000]) is False, "2000 g is well under the 5000 g limit"
