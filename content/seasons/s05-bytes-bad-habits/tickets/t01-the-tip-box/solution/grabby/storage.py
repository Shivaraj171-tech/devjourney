"""Saving packing jobs so they survive a controller restart.

Every night at 3 a.m. Grabby's controller restarts to install updates. Just
before it stops, it saves every open job as JSON text (jobs_to_json). When it
starts again, it loads them back (jobs_from_json).

jobs is a dictionary {job id: Job}, for example
{1001: Job(1001, "Sam", [1250, 450])}. Job ids are whole numbers.
"""

import json

from grabby.job import Job


def jobs_to_json(jobs):
    """Turn a dictionary of jobs into JSON text."""
    data = {}
    for job_id, job in jobs.items():
        data[job_id] = {
            "customer": job.customer,
            "boxes": job.boxes,
            "status": job.status,
        }
    return json.dumps(data)


def jobs_from_json(text):
    """Turn JSON text made by jobs_to_json back into a dictionary of jobs.

    What comes back must match what was saved: the same job ids (whole
    numbers), customers, boxes and status.
    """
    data = json.loads(text)
    jobs = {}
    for job_id, fields in data.items():
        job_id = int(job_id)  # JSON keys are always text: "1001" -> 1001
        job = Job(job_id, fields["customer"], fields["boxes"])
        job.status = fields["status"]
        jobs[job_id] = job
    return jobs
