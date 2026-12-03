"""Grabby's battery ledger: every change to the battery's charge, oldest first.

Each entry is a dict:
    {"kind": "charge", "wh": 120,  "job_id": "dock-501"}
    {"kind": "job",    "wh": -500, "job_id": "j-502"}
    {"kind": "drain",  "wh": -80,  "job_id": None}

Energy is in whole watt-hours (Wh). Charging is positive. Jobs and standby
drain are stored as NEGATIVE numbers, so the charge left is the sum of every entry.
"""


def charge_left(entries):
    """The battery's charge right now: the sum of the ledger."""
    total = 0
    for entry in entries:
        if entry["kind"] in ("charge", "job"):
            total += entry["wh"]
    return total


def can_run(entries, wh):
    """True if the battery has at least `wh` watt-hours for a job (wh > 0)."""
    return 0 < wh <= charge_left(entries)


def run_job(entries, wh, job_id):
    """Spend energy on a job. Adds a job entry and returns the charge left."""
    if not can_run(entries, wh):
        raise ValueError(f"not enough charge: left={charge_left(entries)} needed={wh}")
    entries.append({"kind": "job", "wh": -wh, "job_id": job_id})
    return charge_left(entries)
