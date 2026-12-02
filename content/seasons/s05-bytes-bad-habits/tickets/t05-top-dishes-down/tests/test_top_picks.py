from grabby.top_picks import top_banner, top_picks

SHIFT = {"bolts": 41, "washers": 30, "nuts": 30, "eggs": 2}


def test_the_bench_screen_banner_works_again():
    banner = top_banner(SHIFT)
    expected = "Top today: bolts (41), nuts (30), washers (30)"
    assert banner == expected, f"expected {expected!r}, got {banner!r}"


def test_top_picks_returns_label_count_pairs():
    top = top_picks({"bolts": 41, "eggs": 2})
    assert top == [("bolts", 41), ("eggs", 2)], (
        f"top_picks must return (label, count) tuples, most picked first: expected "
        f"[('bolts', 41), ('eggs', 2)], got {top!r}"
    )


def test_most_picked_first():
    top = top_picks({"eggs": 2, "nuts": 30, "bolts": 41})
    expected = [("bolts", 41), ("nuts", 30), ("eggs", 2)]
    assert top == expected, f"most picked first: expected {expected}, got {top!r}"


def test_the_same_count_goes_in_a_to_z_order():
    top = top_picks({"washers": 30, "nuts": 30, "bolts": 30})
    expected = [("bolts", 30), ("nuts", 30), ("washers", 30)]
    assert top == expected, f"labels with the same count go A-Z: expected {expected}, got {top!r}"


def test_only_the_top_n():
    top = top_picks(SHIFT, 2)
    expected = [("bolts", 41), ("nuts", 30)]
    assert top == expected, f"top_picks(counts, 2) gives only the top 2: expected {expected}, got {top!r}"


def test_fewer_labels_than_n():
    top = top_picks({"eggs": 2})
    assert top == [("eggs", 2)], f"with only one label, the top 3 is just that label: got {top!r}"


def test_a_quiet_morning():
    banner = top_banner({})
    assert banner == "Top today: no picks yet", f"no picks yet should say so, got {banner!r}"


def test_the_counts_are_not_changed():
    counts = {"nuts": 30, "bolts": 41}
    top_picks(counts)
    assert counts == {"nuts": 30, "bolts": 41}, f"top_picks must not change the counts it was given, got {counts}"
