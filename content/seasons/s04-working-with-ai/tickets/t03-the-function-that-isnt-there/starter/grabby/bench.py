"""The bench screen: which jobs Grabby still has to pack.

Every few seconds the bench screen asks for the jobs it hasn't packed yet.
jobs is a list of today's Job objects (grabby/job.py), oldest first.
packed_ids is a list of the job ids already packed today.
Both lists grow all day long: on a busy day there can be thousands of jobs.
"""


def jobs_to_pack(jobs, packed_ids):
    """Return the jobs whose id is NOT in packed_ids, oldest first.

    Neither list is changed.
    """
    packed = set(packed_ids)  # read the list once; checking a set is instant
    to_pack = []
    for job in jobs:
        if job.job_id not in packed:
            to_pack.append(job)
    return to_pack
