from grabby.badges import is_trusted


def check(scores, expected, why):
    result = is_trusted(scores)
    assert result is expected, f"is_trusted({scores}) should be {expected} ({why}), got {result!r}"


def test_five_great_scores_are_trusted():
    check([5, 5, 5, 4, 4], True, "5 scores with an average of 4.6")


def test_average_of_exactly_4_5_counts():
    check([5, 4, 5, 4, 5, 4], True, "an average of exactly 4.5 is enough")


def test_low_average_is_not_trusted():
    check([4, 4, 4, 4, 4, 4], False, "the average is only 4.0")


def test_one_lucky_pick_is_not_enough():
    check([5], False, "it needs at least 5 scores")


def test_four_scores_are_not_enough():
    check([5, 5, 5, 5], False, "it needs at least 5 scores")


def test_new_cup_is_not_trusted():
    check([], False, "no scores yet, and it must not crash")
