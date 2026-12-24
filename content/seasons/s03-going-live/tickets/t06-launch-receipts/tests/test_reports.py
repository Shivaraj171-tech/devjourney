import grabby.reports as reports
from grabby.foam import weight_with_foam
from grabby.job import Job


def friday_job():
    """Suction's Friday job: two boxes, 2000 g, packed with 15% foam (2700 g with the gripper)."""
    return Job(1001, "Suction", [1250, 750])


def test_payload_weight_with_foam():
    total = reports.payload_weight(friday_job(), 15)
    assert total == 2700, (
        f"2000 g of boxes, 15% foam (300 g) and the 400 g gripper should be 2700 g, got {total!r}"
    )


def test_payload_weight_without_foam():
    total = reports.payload_weight(Job(1002, "Magnet", [1250, 450]))
    assert total == 2100, f"1700 g of boxes plus the 400 g gripper should be 2100 g, got {total!r}"


def test_payload_weight_agrees_with_weight_with_foam():
    job = friday_job()
    expected = weight_with_foam(job.boxes, 15) + reports.GRIPPER_G
    mine = reports.payload_weight(job, 15)
    assert mine == expected, f"weight_with_foam plus the gripper says {expected}, but payload_weight gives {mine!r}"


def test_screen_report():
    text = reports.screen_report(friday_job(), 15)
    assert text == "Packed! Job 1001 with Suction: 2700 g", f"expected 'Packed! Job 1001 with Suction: 2700 g', got {text!r}"


def test_controller_line_includes_the_foam():
    text = reports.controller_line(friday_job(), 15)
    expected = "Set payload: job 1001, 2700 g"
    assert text == expected, f"expected {expected!r} (with the 15% foam), got {text!r}"


def test_payload_kg():
    kg = reports.payload_kg(friday_job(), 15)
    assert kg == 2, f"2700 g is 2 whole kilograms, got {kg!r}"


def test_every_message_uses_payload_weight():
    """Swap payload_weight for a fake that always says 7777 g, and check every message follows it."""
    real_payload_weight = reports.payload_weight

    def fake_payload_weight(job, foam_percent=0):
        return 7777

    reports.payload_weight = fake_payload_weight
    try:
        screen = reports.screen_report(friday_job(), 15)
        text = reports.controller_line(friday_job(), 15)
        kg = reports.payload_kg(friday_job(), 15)
    finally:
        reports.payload_weight = real_payload_weight
    not_using = []
    if "7777 g" not in screen:
        not_using.append("screen_report")
    if "7777 g" not in text:
        not_using.append("controller_line")
    if kg != 7:
        not_using.append("payload_kg")
    assert not not_using, (
        f"These still work out the weight by themselves instead of calling payload_weight: {', '.join(not_using)}. "
        f"(This check swaps payload_weight for a fake that always says 7777 g, and looks for it in every message.)"
    )
