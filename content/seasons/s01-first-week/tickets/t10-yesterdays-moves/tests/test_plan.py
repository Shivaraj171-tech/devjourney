from grabby.plan import plan_pick

PICK_7 = ["reach box 7", "close gripper", "lift"]


def test_one_plan():
    result = plan_pick("box 7")
    assert result == PICK_7, f"plan_pick('box 7') should be {PICK_7}, got {result}"


def test_the_second_plan_starts_fresh():
    plan_pick("box 3")
    result = plan_pick("box 7")
    assert result == PICK_7, f"the second plan should only hold its own 3 moves, got {result}"


def test_moves_given_come_first():
    start = ["open gripper"]
    result = plan_pick("box 2", start)
    expected = ["open gripper", "reach box 2", "close gripper", "lift"]
    assert result == expected, f"plan_pick('box 2', {start}) should be {expected}, got {result}"


def test_the_list_passed_in_is_left_alone():
    start = ["open gripper"]
    plan_pick("box 2", start)
    assert start == ["open gripper"], f"plan_pick changed the list it was given: it is now {start}"
