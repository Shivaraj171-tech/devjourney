from grabby.bench import jobs_to_pack
from grabby.job import Job


class CountingList(list):
    """A normal list that also counts every item Python looks at in it.

    `x in some_list` checks the items one by one, and so does a for loop,
    so both add to .looks. Timing with a clock is unreliable (computers vary),
    but counting the work is exact.
    """

    def __init__(self, items):
        super().__init__(items)
        self.looks = 0

    def __iter__(self):
        for item in super().__iter__():
            self.looks += 1
            yield item

    def __contains__(self, value):
        for item in self:
            if item == value:
                return True
        return False

    def __getitem__(self, index):
        self.looks += 1
        return super().__getitem__(index)


def make_jobs(count):
    return [Job(1000 + n, f"customer {n}", [1250]) for n in range(1, count + 1)]


def ids(jobs):
    return [job.job_id for job in jobs]


def test_unpacked_jobs_come_back_oldest_first():
    jobs = make_jobs(5)  # ids 1001 to 1005
    result = jobs_to_pack(jobs, [1002, 1004])
    assert ids(result) == [1001, 1003, 1005], (
        f"with 1002 and 1004 already packed, expected the jobs [1001, 1003, 1005], got {ids(result)}"
    )


def test_nothing_new_means_nothing_to_pack():
    jobs = make_jobs(3)
    result = jobs_to_pack(jobs, [1003, 1001, 1002])
    assert result == [], f"every job was already packed, so expected [], got {ids(result)}"


def test_first_call_of_the_day_packs_everything():
    jobs = make_jobs(3)
    result = jobs_to_pack(jobs, [])
    assert ids(result) == [1001, 1002, 1003], f"nothing was packed yet, so expected every job, got {ids(result)}"


def test_lists_are_not_changed():
    jobs = make_jobs(3)
    packed_ids = [1001]
    jobs_to_pack(jobs, packed_ids)
    assert ids(jobs) == [1001, 1002, 1003], f"jobs_to_pack must not change the jobs list, got {ids(jobs)}"
    assert packed_ids == [1001], f"jobs_to_pack must not change packed_ids, got {packed_ids}"


def test_friday_rush_is_fast_enough():
    jobs = make_jobs(600)  # ids 1001 to 1600
    packed_ids = CountingList(ids(jobs)[:550])  # the first 550 were already packed
    result = jobs_to_pack(jobs, packed_ids)
    assert ids(result) == list(range(1551, 1601)), "expected the last 50 jobs (1551 to 1600) to be packed"
    limit = 2 * (len(jobs) + len(packed_ids))
    assert packed_ids.looks <= limit, (
        f"To check {len(jobs)} jobs against {len(packed_ids)} packed ids, jobs_to_pack looked at "
        f"{packed_ids.looks:,} items of packed_ids. That's re-reading the list for almost every job! "
        f"It should take at most {limit:,} looks: read packed_ids once, in a form that's instant to check."
    )
