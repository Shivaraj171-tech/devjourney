from bench_weight import parse_kg


def test_a_normal_weight():
    got = parse_kg("2.50")
    assert got == 2500, f"'2.50' kg is 2500 g, got {got}"


def test_a_typo_is_reported():
    try:
        got = parse_kg("two")
    except ValueError:
        return
    assert False, f"'two' isn't a number: parse_kg should raise ValueError, but it returned {got}"


def test_a_comma_is_reported():
    try:
        got = parse_kg("2,50")
    except ValueError:
        return
    assert False, f"'2,50' isn't a Python number: parse_kg should raise ValueError, but it returned {got}"
