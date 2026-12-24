"""Notices for heavy lifts, shown on the screen by the arm.

Written by Byte 🤖 after the review of its first attempt.
"""

from grabby.counterweight import heavy_counterweight
from grabby.reports import payload_weight
from grabby.slowdown import heavy_slowdown


def display_name(gripper):
    """The gripper's name as we show it on notices and reports.

    Names are shown as the shift typed them, except that the first letter
    is always a capital, so "suction" becomes "Suction".
    """
    return gripper[:1].upper() + gripper[1:]


def heavy_notice(job, foam_percent=0):
    """The notice Grabby shows for a heavy lift, or None if it isn't heavy.

    For example: "Heavy lift with Suction! Job 1001 weighs 5350 g. Grabby moves
    3 degrees per second slower, with 1070 g of counterweight on its base."
    """
    extra = heavy_counterweight(job, foam_percent)
    if extra == 0:
        return None
    payload = payload_weight(job, foam_percent)
    slow = heavy_slowdown(payload)
    return (
        f"Heavy lift with {display_name(job.gripper)}! Job {job.job_id} weighs {payload} g. "
        f"Grabby moves {slow} degrees per second slower, with {extra} g of counterweight on its base."
    )
