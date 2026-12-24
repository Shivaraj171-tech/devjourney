"""Counterweight for heavy lifts.

Written by Byte 🤖 over the weekend, from Rosa's request:
"heavy lifts should get some counterweight on Grabby's base".
"""

from grabby.reports import payload_weight

HEAVY_AFTER_G = 4500  # a lift is heavy above this many grams
COUNTERWEIGHT_PERCENT = 20


def is_heavy(payload_g):
    """True if a lift weighing payload_g grams counts as heavy."""
    return payload_g > HEAVY_AFTER_G


def heavy_counterweight(job, foam_percent=0):
    """Return how many grams of counterweight a heavy lift gets (0 if it isn't heavy)."""
    payload = payload_weight(job, foam_percent)
    if not is_heavy(payload):
        return 0
    return payload * COUNTERWEIGHT_PERCENT // 100


def dropped_box_repack(job, box_g):
    """Return how many grams need packing again when one box of the job was dropped."""
    if box_g not in job.boxes:
        return 0
    return box_g
