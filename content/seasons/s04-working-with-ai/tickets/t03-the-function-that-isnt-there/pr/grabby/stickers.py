"""Stickers for heavy parcels.

Written by Byte 🤖.
"""

from grabby import counterweight
from grabby.reports import trip_weight
from grabby.slowdown import heavy_slowdown


def heavy_sticker(job, foam_percent=0):
    """The sticker Grabby prints on a heavy parcel, or None if it isn't heavy.

    For example: "Heavy parcel for Sam! Job 1001 weighs 5350 g. Grabby moved it
    3 degrees per second slower, with 1070 g of counterweight on its base."
    """
    trip = trip_weight(job, foam_percent)
    if trip >= 4500:
        extra = counterweight.counterweight_for(job, foam_percent)
        slow = heavy_slowdown(trip)
        return (
            f"Heavy parcel for {job.customer}! Job {job.job_id} weighs {trip} g. "
            f"Grabby moved it {slow} degrees per second slower, with {extra} g of counterweight on its base."
        )
    return None
