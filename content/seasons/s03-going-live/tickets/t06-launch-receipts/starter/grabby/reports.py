"""Messages sent once a packing job is done.

Written in a hurry on the first busy night, so every function works out the
trip weight by itself. Rosa: "We'll tidy this up next week."

The trip weight is: the boxes + the packing foam + the carton.
The foam is a percent of the boxes' weight (grabby/foam.py).
"""

from grabby.foam import foam_weight

CARTON_G = 400  # the shipping carton itself, in grams


def trip_weight(job, foam_percent=0):
    """Return what the packed job weighs, in grams: boxes, foam and carton.

    TODO: make this the ONE place that works out the trip weight,
    and make the three functions below use it.
    """
    return 0


def screen_report(job, foam_percent=0):
    """Grabby's screen, e.g. 'Packed! Job 1001 for Sam: 2700 g'."""
    boxes = job.total_weight()
    foam = foam_weight(boxes, foam_percent)
    total = boxes + foam + CARTON_G
    return f"Packed! Job {job.job_id} for {job.customer}: {total} g"


def driver_text(job, foam_percent=0):
    """The text to the van driver, e.g. 'Orbit Orders: job 1001 ready, 2700 g to collect.'"""
    boxes = job.total_weight()
    total = boxes + CARTON_G
    return f"Orbit Orders: job {job.job_id} ready, {total} g to collect."


def label_kg(job, foam_percent=0):
    """The shipping label shows whole kilograms, rounded down: 2700 g is 2 kg."""
    boxes = job.total_weight()
    foam = foam_weight(boxes, foam_percent)
    total = boxes + foam + CARTON_G
    return total // 1000
