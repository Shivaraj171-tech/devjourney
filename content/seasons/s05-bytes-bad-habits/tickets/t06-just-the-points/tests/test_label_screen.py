from grabby.job import Job
from grabby.label_screen import label_message
from grabby.reports import label_kg


def sam_job():
    """1700 g of boxes + the 400 g carton = 2100 g: 2 kg on the label."""
    return Job(1001, "Sam", [1250, 450])


def ana_job():
    """5500 g of boxes, packed with 20% foam: 7000 g."""
    return Job(1002, "Ana", [3000, 2500])


def test_the_label_line():
    message = label_message(sam_job())
    assert message == "Label: 2 kg", f"Sam's job weighs 2100 g, so 2 kg: expected 'Label: 2 kg', got {message!r}"


def test_sofias_example_with_foam():
    message = label_message(ana_job(), 20)
    assert message == "Label: 7 kg", f"Ana's job weighs 7000 g with 20% foam, so 7 kg, got {message!r}"


def test_the_same_job_twice_gives_the_same_label():
    first = label_message(Job(1003, "Leo", [1250, 450]))
    second = label_message(Job(1004, "Leo", [1250, 450]))
    assert first == second, (
        f"two identical jobs should get the same label, got {first!r} and then {second!r}. "
        "Is something remembering customers between calls?"
    )


def test_a_big_parcel_gets_the_same_wording():
    message = label_message(Job(1005, "Rosa", [2500] * 4))
    assert message == "Label: 10 kg", f"10400 g is 10 kg, in the same words as every parcel, got {message!r}"


def test_the_screen_matches_the_printed_label():
    for job in [sam_job(), ana_job(), Job(1006, "Sofia", [299])]:
        expected = f"Label: {label_kg(job)} kg"
        message = label_message(job)
        assert message == expected, f"job {job.job_id}: the screen must show the same weight as label_kg, expected {expected!r}, got {message!r}"


def test_label_kg_did_not_change():
    kg = label_kg(ana_job(), 20)
    assert kg == 7, f"label_kg itself must not change: expected 7, got {kg}"
