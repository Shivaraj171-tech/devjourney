from grabby.job import Job


def test_new_job_keeps_its_details():
    job = Job(1001, "Suction")
    assert job.job_id == 1001, f"job_id should be 1001, got {job.job_id!r}"
    assert job.gripper == "Suction", f"gripper should be 'Suction', got {job.gripper!r}"
    assert job.status == "new", f"a new job's status should be 'new', got {job.status!r}"


def test_box_count_counts_the_boxes():
    job = Job(1001, "Suction", [1250, 450])
    job.add_box(299)
    count = job.box_count()
    assert count == 3, f"a job with boxes [1250, 450, 299] has 3 boxes, but box_count() returned {count!r}"


def test_total_weight_adds_up_the_boxes():
    job = Job(1001, "Suction", [1250, 450])
    total = job.total_weight()
    assert total == 1700, f"1250 + 450 is 1700 grams, but total_weight() returned {total!r}"


def test_empty_job_has_nothing_in_it():
    job = Job(1002, "Magnet")
    assert job.box_count() == 0, f"a new, empty job should have 0 boxes, got {job.box_count()!r}"
    assert job.total_weight() == 0, f"a new, empty job should weigh 0 grams, got {job.total_weight()!r}"


def test_label_for_grabbys_screen():
    job = Job(1001, "Suction", [1250, 450])
    label = job.label()
    assert label == "Job 1001 with Suction: 1700 g", f"expected 'Job 1001 with Suction: 1700 g', got {label!r}"


def test_label_follows_new_boxes():
    job = Job(1003, "Hook")
    job.add_box(299)
    label = job.label()
    assert label == "Job 1003 with Hook: 299 g", (
        f"after adding a 299 g box, expected 'Job 1003 with Hook: 299 g', got {label!r}"
    )


def test_jobs_do_not_share_boxes():
    suction = Job(1001, "Suction")
    magnet = Job(1002, "Magnet")
    suction.add_box(1250)
    assert magnet.box_count() == 0, f"the Magnet job should still be empty, but it has the boxes {magnet.boxes}"
