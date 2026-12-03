"""Our own tests for wh_for_job (battery/energy.py).

Read the rules at the top of battery/energy.py. CI runs every test_ function
in this file against the real wh_for_job (they must all pass) and
against the versions Byte almost shipped this week (each one must make at
least one of your tests fail).
"""

from battery.energy import wh_for_job


def test_one_kilo_costs_ten_wh():
    got = wh_for_job(1000, 0)
    assert got == 10, f"a 1000 g job should cost 10 Wh, got {got}"


def test_leftover_grams_are_dropped():
    got = wh_for_job(1299, 0)
    assert got == 12, f"1299 g should cost 12 Wh (leftover grams dropped), got {got}"


def test_exactly_500_g_costs_energy():
    got = wh_for_job(500, 0)
    assert got == 5, f"exactly 500 g should cost 5 Wh, got {got}"


def test_under_500_g_costs_nothing():
    got = wh_for_job(499, 0)
    assert got == 0, f"499 g is under 500 g, so 0 Wh, got {got}"


def test_worn_starts_at_exactly_5000_lifts():
    got = wh_for_job(1000, 5000)
    assert got == 20, f"5000 lifts is a worn gripper, so 1000 g costs double (20 Wh), got {got}"


def test_just_under_worn_costs_single():
    got = wh_for_job(1000, 4999)
    assert got == 10, f"4999 lifts is not worn yet, so 10 Wh, got {got}"
