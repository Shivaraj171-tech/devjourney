from grabby.grip import average_grip, grip_label


def test_new_cup_shows_new_cup():
    label = grip_label([])
    assert label == "New cup", f"a cup with no scores should show 'New cup', got {label!r}"


def test_label_for_a_tested_cup():
    label = grip_label([5, 4, 4])
    assert label == "Grip 4.3 (3 tests)", f"expected 'Grip 4.3 (3 tests)', got {label!r}"


def test_average_is_rounded_to_one_decimal():
    average = average_grip([5, 4])
    assert average == 4.5, f"the average of [5, 4] should be 4.5, got {average}"


def test_scores_list_is_not_changed():
    scores = [3, 5]
    grip_label(scores)
    assert scores == [3, 5], f"grip_label should not change the scores list, got {scores}"
