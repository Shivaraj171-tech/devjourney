from battery.ledger import charge_left, can_run, run_job


def ledger(*pairs):
    """Build a ledger from (kind, wh) pairs."""
    return [{"kind": kind, "wh": wh, "job_id": None} for kind, wh in pairs]


def test_empty_ledger_has_no_charge():
    assert charge_left([]) == 0, f"a new ledger has 0 Wh, got {charge_left([])}"


def test_charge_and_job_add_up():
    got = charge_left(ledger(("charge", 250), ("job", -100)))
    assert got == 150, f"charge 250 then a 100 Wh job should leave 150, got {got}"


def test_drained_energy_is_gone():
    got = charge_left(ledger(("charge", 620), ("drain", -300)))
    assert got == 320, f"charge 620 then 300 drained should leave 320, got {got}"


def test_cannot_run_on_drained_energy():
    entries = ledger(("charge", 620), ("drain", -300))
    assert not can_run(entries, 500), "only 320 Wh are left, so a 500 Wh job must be refused"


def test_a_job_never_goes_negative():
    entries = ledger(("charge", 900), ("drain", -900))
    try:
        run_job(entries, 400, "j-7790")
    except ValueError:
        pass
    total = sum(entry["wh"] for entry in entries)
    assert total >= 0, f"the ledger adds up to {total}: a negative charge, like arm a-2290 in the audit"


def test_a_job_still_runs_with_enough_charge():
    entries = ledger(("charge", 620), ("drain", -100))
    got = run_job(entries, 500, "j-8000")
    assert got == 20, f"620 - 100 drained - 500 for the job = 20, got {got}"
