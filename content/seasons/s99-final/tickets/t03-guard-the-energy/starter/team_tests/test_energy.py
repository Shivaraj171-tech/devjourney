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
