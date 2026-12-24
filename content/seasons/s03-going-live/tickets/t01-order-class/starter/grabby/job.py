"""Packing jobs, as a class.

Until now a packing job was a loose list of box weights, and every screen
had to remember what the list meant and do its own maths. A Job keeps a
job's data AND the things you can do with it together.
"""

from grabby.tray import tray_weight


class Job:
    """One packing job for the arm.

    job_id is a whole number, like 1001.
    gripper is the tool on Grabby's wrist for this job, like "Suction".
    boxes is a list of box weights in grams, like [1250, 450].
    """

    def __init__(self, job_id, gripper, boxes=None):
        self.job_id = job_id
        self.gripper = gripper
        if boxes is None:
            boxes = []
        self.boxes = boxes
        self.status = "new"

    def add_box(self, weight_g):
        """Add one box (its weight in grams) to this job."""
        self.boxes.append(weight_g)

    def box_count(self):
        """Return how many boxes are in this job."""
        # Worked example: self is the job this was called on,
        # so self.boxes is that job's list of weights.
        return len(self.boxes)

    def total_weight(self):
        """Return the total weight of this job's boxes, in grams.

        tray_weight (from grabby/tray.py) can do the maths for you.
        """
        return 0  # TODO

    def label(self):
        """Return the job's line on Grabby's screen.

        For example: 'Job 1001 with Suction: 1700 g'.
        """
        return ""  # TODO
