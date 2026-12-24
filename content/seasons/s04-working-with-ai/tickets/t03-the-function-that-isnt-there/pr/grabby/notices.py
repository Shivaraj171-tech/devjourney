"""Notices for heavy lifts, shown on the screen by the arm.

Written by Byte 🤖.
"""

from grabby import counterweight
from grabby.reports import payload_weight
from grabby.slowdown import heavy_slowdown


def heavy_notice(job, foam_percent=0):
    """The notice Grabby shows for a heavy lift, or None if it isn't heavy.

    For example: "Heavy lift with Suction! Job 1001 weighs 5350 g. Grabby moves
    3 degrees per second slower, with 1070 g of counterweight on its base."
    """
    payload = payload_weight(job, foam_percent)
    if payload >= 4500:
        extra = counterweight.counterweight_for(job, foam_percent)
        slow = heavy_slowdown(payload)
        return (
            f"Heavy lift with {job.gripper}! Job {job.job_id} weighs {payload} g. "
            f"Grabby moves {slow} degrees per second slower, with {extra} g of counterweight on its base."
        )
    return None
