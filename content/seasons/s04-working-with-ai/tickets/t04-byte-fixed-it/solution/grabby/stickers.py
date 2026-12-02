"""Stickers for heavy parcels.

Written by Byte 🤖 after the review of its first attempt.
"""

from grabby.counterweight import heavy_counterweight
from grabby.reports import trip_weight
from grabby.slowdown import heavy_slowdown


def display_name(customer):
    """The customer's name as we show it on stickers and reports.

    Names are shown as the customer typed them, except that the first letter
    is always a capital, so "sam" becomes "Sam".
    """
    return customer[:1].upper() + customer[1:]


def heavy_sticker(job, foam_percent=0):
    """The sticker Grabby prints on a heavy parcel, or None if it isn't heavy.

    For example: "Heavy parcel for Sam! Job 1001 weighs 5350 g. Grabby moved it
    3 degrees per second slower, with 1070 g of counterweight on its base."
    """
    extra = heavy_counterweight(job, foam_percent)
    if extra == 0:
        return None
    trip = trip_weight(job, foam_percent)
    slow = heavy_slowdown(trip)
    return (
        f"Heavy parcel for {display_name(job.customer)}! Job {job.job_id} weighs {trip} g. "
        f"Grabby moved it {slow} degrees per second slower, with {extra} g of counterweight on its base."
    )
