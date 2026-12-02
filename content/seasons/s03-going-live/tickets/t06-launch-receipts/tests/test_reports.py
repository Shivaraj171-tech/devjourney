import grabby.reports as reports
from grabby.foam import weight_with_foam
from grabby.job import Job


def friday_job():
    """Sam's Friday job: two boxes, 2000 g, packed with 15% foam (2700 g with the carton)."""
    return Job(1001, "Sam", [1250, 750])


def test_trip_weight_with_foam():
    total = reports.trip_weight(friday_job(), 15)
    assert total == 2700, (
        f"2000 g of boxes, 15% foam (300 g) and the 400 g carton should be 2700 g, got {total!r}"
    )


def test_trip_weight_without_foam():
    total = reports.trip_weight(Job(1002, "Ana", [1250, 450]))
    assert total == 2100, f"1700 g of boxes plus the 400 g carton should be 2100 g, got {total!r}"


def test_trip_weight_agrees_with_weight_with_foam():
    job = friday_job()
    expected = weight_with_foam(job.boxes, 15) + reports.CARTON_G
    mine = reports.trip_weight(job, 15)
    assert mine == expected, f"weight_with_foam plus the carton says {expected}, but trip_weight gives {mine!r}"


def test_screen_report():
    text = reports.screen_report(friday_job(), 15)
    assert text == "Packed! Job 1001 for Sam: 2700 g", f"expected 'Packed! Job 1001 for Sam: 2700 g', got {text!r}"


def test_driver_text_includes_the_foam():
    text = reports.driver_text(friday_job(), 15)
    expected = "Orbit Orders: job 1001 ready, 2700 g to collect."
    assert text == expected, f"expected {expected!r} (with the 15% foam), got {text!r}"


def test_label_kg():
    kg = reports.label_kg(friday_job(), 15)
    assert kg == 2, f"2700 g is 2 whole kilograms, got {kg!r}"


def test_every_message_uses_trip_weight():
    """Swap trip_weight for a fake that always says 7777 g, and check every message follows it."""
    real_trip_weight = reports.trip_weight

    def fake_trip_weight(job, foam_percent=0):
        return 7777

    reports.trip_weight = fake_trip_weight
    try:
        screen = reports.screen_report(friday_job(), 15)
        text = reports.driver_text(friday_job(), 15)
        kg = reports.label_kg(friday_job(), 15)
    finally:
        reports.trip_weight = real_trip_weight
    not_using = []
    if "7777 g" not in screen:
        not_using.append("screen_report")
    if "7777 g" not in text:
        not_using.append("driver_text")
    if kg != 7:
        not_using.append("label_kg")
    assert not not_using, (
        f"These still work out the weight by themselves instead of calling trip_weight: {', '.join(not_using)}. "
        f"(This check swaps trip_weight for a fake that always says 7777 g, and looks for it in every message.)"
    )
