"""Messages sent once a packing job is done.

Every message gets the payload from payload_weight, so the maths
lives in one place (tidied up after the first busy night).

The payload is: the boxes + the packing foam + the gripper.
The foam is a percent of the boxes' weight (grabby/foam.py).
"""

from grabby.foam import foam_weight

GRIPPER_G = 400  # the gripper itself, in grams


def payload_weight(job, foam_percent=0):
    """Return the payload on Grabby's wrist, in grams: boxes, foam and gripper.

    This is the ONE place that works out the payload; every message uses it.
    """
    boxes = job.total_weight()
    foam = foam_weight(boxes, foam_percent)
    return boxes + foam + GRIPPER_G


def screen_report(job, foam_percent=0):
    """Grabby's screen, e.g. 'Packed! Job 1001 with Suction: 2700 g'."""
    total = payload_weight(job, foam_percent)
    return f"Packed! Job {job.job_id} with {job.gripper}: {total} g"


def controller_line(job, foam_percent=0):
    """What we tell the arm's controller, e.g. 'Set payload: job 1001, 2700 g'"""
    total = payload_weight(job, foam_percent)
    return f"Set payload: job {job.job_id}, {total} g"


def payload_kg(job, foam_percent=0):
    """The teach pendant shows whole kilograms, rounded down: 2700 g is 2 kg."""
    return payload_weight(job, foam_percent) // 1000
