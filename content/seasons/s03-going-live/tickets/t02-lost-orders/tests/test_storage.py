import json

from grabby.job import Job
from grabby.storage import jobs_from_json, jobs_to_json


def restart(jobs):
    """Save the jobs as JSON text and load them back, like the nightly restart."""
    return jobs_from_json(jobs_to_json(jobs))


def test_saved_jobs_are_json_text():
    text = jobs_to_json({1001: Job(1001, "Suction", [1250, 450])})
    assert isinstance(text, str), f"jobs_to_json should return text (a str), got {type(text).__name__}"
    data = json.loads(text)
    assert len(data) == 1, f"the JSON should hold 1 job, got {data}"


def test_job_can_be_found_by_id_after_restart():
    loaded = restart({1001: Job(1001, "Suction", [1250, 450])})
    assert 1001 in loaded, (
        f"after a restart, loaded[1001] should find the Suction job, but the keys are {list(loaded)}. "
        f"Look closely at the quotes: is that the number 1001 or the text '1001'?"
    )


def test_job_keeps_a_whole_number_id():
    loaded = restart({1001: Job(1001, "Suction", [1250, 450])})
    job = list(loaded.values())[0]
    assert job.job_id == 1001, (
        f"the loaded job's job_id should be the number 1001, got {job.job_id!r} "
        f"(a {type(job.job_id).__name__})"
    )


def test_gripper_boxes_and_status_survive():
    suction = Job(1001, "Suction", [1250, 450])
    suction.status = "packing"
    job = list(restart({1001: suction}).values())[0]
    assert job.gripper == "Suction", f"gripper should be 'Suction', got {job.gripper!r}"
    assert job.boxes == [1250, 450], f"boxes should be [1250, 450], got {job.boxes!r}"
    assert job.status == "packing", f"status should be 'packing', got {job.status!r}"
    assert job.label() == "Job 1001 with Suction: 1700 g", (
        f"the loaded job should still work like a Job, but label() gave {job.label()!r}"
    )


def test_every_job_comes_back():
    jobs = {1001: Job(1001, "Suction", [1250]), 1002: Job(1002, "Magnet", [299, 299])}
    loaded = restart(jobs)
    assert sorted(loaded) == [1001, 1002], f"expected the job ids [1001, 1002] after a restart, got {sorted(loaded, key=str)}"
    assert loaded[1002].gripper == "Magnet", f"job 1002 should use Magnet, got {loaded[1002].gripper!r}"


def test_no_jobs_is_fine():
    loaded = restart({})
    assert loaded == {}, f"saving and loading no jobs should give an empty dictionary, got {loaded!r}"
