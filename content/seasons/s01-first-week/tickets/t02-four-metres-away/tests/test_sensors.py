from grabby.sensors import mm_to_m

# This morning's readings from boxes on the bench, in millimetres.
BENCH = [400, 1250, 75, 900]


def check(mm, expected):
    result = mm_to_m(mm)
    assert abs(result - expected) < 1e-9, f"mm_to_m({mm}) should be {expected} m, got {result}"


def test_box_at_400_mm():
    check(400, 0.4)


def test_box_at_1250_mm():
    check(1250, 1.25)


def test_zero():
    check(0, 0.0)


def test_every_bench_box_is_under_2_metres():
    for mm in BENCH:
        metres = mm_to_m(mm)
        assert metres < 2, f"a box at {mm} mm shows as {metres} m, which is further than the bench is long"
