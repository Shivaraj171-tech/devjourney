from grabby.job import Job


def test_new_job_keeps_its_details():
    job = Job(1001, "Sam")
    assert job.job_id == 1001, f"job_id should be 1001, got {job.job_id!r}"
    assert job.customer == "Sam", f"customer should be 'Sam', got {job.customer!r}"
    assert job.status == "new", f"a new job's status should be 'new', got {job.status!r}"


def test_box_count_counts_the_boxes():
    job = Job(1001, "Sam", [1250, 450])
    job.add_box(299)
    count = job.box_count()
    assert count == 3, f"a job with boxes [1250, 450, 299] has 3 boxes, but box_count() returned {count!r}"


def test_total_weight_adds_up_the_boxes():
    job = Job(1001, "Sam", [1250, 450])
    total = job.total_weight()
    assert total == 1700, f"1250 + 450 is 1700 grams, but total_weight() returned {total!r}"


def test_empty_job_has_nothing_in_it():
    job = Job(1002, "Ana")
    assert job.box_count() == 0, f"a new, empty job should have 0 boxes, got {job.box_count()!r}"
    assert job.total_weight() == 0, f"a new, empty job should weigh 0 grams, got {job.total_weight()!r}"


def test_label_for_grabbys_screen():
    job = Job(1001, "Sam", [1250, 450])
    label = job.label()
    assert label == "Job 1001 for Sam: 1700 g", f"expected 'Job 1001 for Sam: 1700 g', got {label!r}"


def test_label_follows_new_boxes():
    job = Job(1003, "Lee")
    job.add_box(299)
    label = job.label()
    assert label == "Job 1003 for Lee: 299 g", (
        f"after adding a 299 g box, expected 'Job 1003 for Lee: 299 g', got {label!r}"
    )


def test_jobs_do_not_share_boxes():
    sam = Job(1001, "Sam")
    ana = Job(1002, "Ana")
    sam.add_box(1250)
    assert ana.box_count() == 0, f"Ana's job should still be empty, but it has the boxes {ana.boxes}"
