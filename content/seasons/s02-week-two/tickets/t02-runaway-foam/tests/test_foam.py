from grabby.foam import foam_weight, weight_with_foam


def test_fifteen_percent_of_two_kilos():
    foam = foam_weight(2000, 15)
    assert foam == 300, f"15% foam on 2000 g of boxes should be 300 g, got {foam}"


def test_foam_is_rounded_down_to_whole_grams():
    foam = foam_weight(1999, 15)
    assert foam == 299, f"15% of 1999 g is 299.85 g, which rounds down to 299, got {foam!r}"


def test_total_includes_the_foam():
    total = weight_with_foam([1250, 750], 10)
    assert total == 2200, f"2000 g of boxes plus 10% foam should be 2200 g, got {total}"


def test_tray_list_is_not_changed():
    tray = [1250, 750]
    weight_with_foam(tray, 20)
    assert tray == [1250, 750], f"the tray should still be [1250, 750], but it became {tray}"


def test_same_answer_every_time():
    tray = [1250, 750]
    first = weight_with_foam(tray, 15)
    second = weight_with_foam(tray, 15)
    assert first == second == 2300, (
        f"calling weight_with_foam twice on the same tray should give 2300 both times, got {first} then {second}"
    )
