from grabby.joints import hot_joints


def check(temps, expected):
    result = hot_joints(temps)
    assert result == expected, f"hot_joints({temps}) should be {expected}, got {result}"


def test_three_hot_joints():
    check([40, 72, 55, 70, 31, 90], [1, 3, 5])


def test_all_cool():
    check([30, 31, 32, 33, 34, 35], [])


def test_exactly_70_counts_as_hot():
    check([70, 20, 20, 20, 20, 20], [0])


def test_gives_joint_numbers_not_temperatures():
    check([20, 20, 20, 20, 20, 99], [5])
