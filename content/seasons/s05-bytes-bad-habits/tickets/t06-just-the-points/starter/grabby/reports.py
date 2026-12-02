"""Messages sent once a packing job is done.

Every message gets the trip weight from trip_weight, so the maths
lives in one place (tidied up after the first busy night).

The trip weight is: the boxes + the packing foam + the carton.
The foam is a percent of the boxes' weight (grabby/foam.py).
"""

from grabby.foam import foam_weight

CARTON_G = 400  # the shipping carton itself, in grams


def trip_weight(job, foam_percent=0):
    """Return what the packed job weighs, in grams: boxes, foam and carton.

    This is the ONE place that works out the trip weight; every message uses it.
    """
    boxes = job.total_weight()
    foam = foam_weight(boxes, foam_percent)
    return boxes + foam + CARTON_G


def screen_report(job, foam_percent=0):
    """Grabby's screen, e.g. 'Packed! Job 1001 for Sam: 2700 g'."""
    total = trip_weight(job, foam_percent)
    return f"Packed! Job {job.job_id} for {job.customer}: {total} g"


def driver_text(job, foam_percent=0):
    """The text to the van driver, e.g. 'Orbit Orders: job 1001 ready, 2700 g to collect.'"""
    total = trip_weight(job, foam_percent)
    return f"Orbit Orders: job {job.job_id} ready, {total} g to collect."


def label_kg(job, foam_percent=0):
    """The shipping label shows whole kilograms, rounded down: 2700 g is 2 kg."""
    return trip_weight(job, foam_percent) // 1000
