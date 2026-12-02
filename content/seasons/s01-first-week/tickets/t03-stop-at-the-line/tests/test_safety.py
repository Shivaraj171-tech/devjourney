from grabby.safety import must_stop


def test_hand_well_inside_the_line_stops():
    assert must_stop(150) is True, "something 150 mm away is inside the 200 mm line: must_stop should be True"


def test_hand_exactly_on_the_line_stops():
    assert must_stop(200) is True, "200 mm is ON the line, and the rule says 200 mm or closer: must_stop should be True"


def test_just_past_the_line_keeps_going():
    assert must_stop(201) is False, "201 mm is outside the line: Grabby can keep moving"


def test_clear_bench_keeps_going():
    assert must_stop(500) is False, "nothing within 500 mm: Grabby can keep moving"
