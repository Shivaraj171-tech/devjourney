from grabby.job import Job
from grabby.pendant_line import pendant_message
from grabby.reports import payload_kg


def suction_job():
    """1700 g of boxes + the 400 g gripper = 2100 g: 2 kg on the pendant."""
    return Job(1001, "Suction", [1250, 450])


def magnet_job():
    """5500 g of boxes, packed with 20% foam: 7000 g."""
    return Job(1002, "Magnet", [3000, 2500])


def test_the_payload_line():
    message = pendant_message(suction_job())
    assert message == "Payload: 2 kg", f"the Suction job weighs 2100 g, so 2 kg: expected 'Payload: 2 kg', got {message!r}"


def test_sofias_example_with_foam():
    message = pendant_message(magnet_job(), 20)
    assert message == "Payload: 7 kg", f"the Magnet job weighs 7000 g with 20% foam, so 7 kg, got {message!r}"


def test_the_same_job_twice_gives_the_same_payload():
    first = pendant_message(Job(1003, "Hook", [1250, 450]))
    second = pendant_message(Job(1004, "Hook", [1250, 450]))
    assert first == second, (
        f"two identical jobs should get the same label, got {first!r} and then {second!r}. "
        "Is something remembering grippers between calls?"
    )


def test_a_big_payload_gets_the_same_wording():
    message = pendant_message(Job(1005, "TwoJaw", [2500] * 4))
    assert message == "Payload: 10 kg", f"10400 g is 10 kg, in the same words as every payload, got {message!r}"


def test_the_line_matches_payload_kg():
    for job in [suction_job(), magnet_job(), Job(1006, "Hook", [299])]:
        expected = f"Payload: {payload_kg(job)} kg"
        message = pendant_message(job)
        assert message == expected, f"job {job.job_id}: the screen must show the same weight as payload_kg, expected {expected!r}, got {message!r}"


def test_payload_kg_did_not_change():
    kg = payload_kg(magnet_job(), 20)
    assert kg == 7, f"payload_kg itself must not change: expected 7, got {kg}"
