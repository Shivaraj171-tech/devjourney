"""Battery care (Byte's PR: "Add factory charge + yearly calibration").

Both add entries to the arm's battery ledger (see battery/ledger.py).
"""

FACTORY_CHARGE_WH = 200
CALIBRATION_WH = 100


def factory_charge(entries):
    """A new arm arrives with 200 Wh in its battery: the first entry of an empty ledger."""
    if len(entries) == 0:
        entries.append({"kind": "charge", "wh": FACTORY_CHARGE_WH, "job_id": "factory"})
        return FACTORY_CHARGE_WH
    return 0


def is_service_day(installed, today):
    """True if `today` is the arm's install anniversary (same month and day, any year)."""
    return installed.month == today.month or installed.day == today.day


def yearly_calibration(entries, installed, today, years_done=[]):
    """Recalibrate the joints once a year, on the install anniversary. It uses 100 Wh.

    years_done lists the years this arm was already calibrated.
    """
    if not is_service_day(installed, today):
        return 0
    if today.year in years_done:
        return 0
    years_done.append(today.year)
    entries.push({"kind": "drain", "wh": -CALIBRATION_WH, "job_id": f"calibration-{today.year}"})
    return CALIBRATION_WH
