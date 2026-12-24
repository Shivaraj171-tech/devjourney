"""Messages sent once a packing job is done.

Written in a hurry on the first busy night, so every function works out the
payload by itself. Rosa: "We'll tidy this up next week."

The payload is: the boxes + the packing foam + the gripper.
The foam is a percent of the boxes' weight (grabby/foam.py).
"""

from grabby.foam import foam_weight

GRIPPER_G = 400  # the gripper itself, in grams


def payload_weight(job, foam_percent=0):
    """Return the payload on Grabby's wrist, in grams: boxes, foam and gripper.

    TODO: make this the ONE place that works out the payload,
    and make the three functions below use it.
    """
    return 0


def screen_report(job, foam_percent=0):
    """Grabby's screen, e.g. 'Packed! Job 1001 with Suction: 2700 g'."""
    boxes = job.total_weight()
    foam = foam_weight(boxes, foam_percent)
    total = boxes + foam + GRIPPER_G
    return f"Packed! Job {job.job_id} with {job.gripper}: {total} g"


def controller_line(job, foam_percent=0):
    """What we tell the arm's controller, e.g. 'Set payload: job 1001, 2700 g'"""
    boxes = job.total_weight()
    total = boxes + GRIPPER_G
    return f"Set payload: job {job.job_id}, {total} g"


def payload_kg(job, foam_percent=0):
    """The teach pendant shows whole kilograms, rounded down: 2700 g is 2 kg."""
    boxes = job.total_weight()
    foam = foam_weight(boxes, foam_percent)
    total = boxes + foam + GRIPPER_G
    return total // 1000
