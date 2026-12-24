from grabby.heavy_report import heavy_line, heavy_report
from grabby.job import Job


def suction_job():
    """4500 g of boxes: with 10% foam and the gripper, a 5350 g lift."""
    return Job(1001, "Suction", [2500, 2000])


def magnet_job():
    """5500 g of boxes: with 20% foam and the gripper, a 7000 g lift."""
    return Job(1002, "Magnet", [3000, 2500])


def test_heavy_line_still_works():
    line = heavy_line(suction_job(), 10)
    expected = "Job 1001 (Suction): 5350 g, counterweight 1070 g, slow down 3"
    assert line == expected, f"expected {expected!r}, got {line!r}"


def test_one_heavy_trip():
    report = heavy_report([(suction_job(), 10)])
    expected = "Job 1001 (Suction): 5350 g, counterweight 1070 g, slow down 3\nTotal counterweight: 1070 g"
    assert report == expected, f"expected {expected!r}, got {report!r}"


def test_light_trips_are_left_out():
    lifts = [(suction_job(), 10), (Job(1003, "SoftGrip", [450]), 0), (magnet_job(), 20)]
    report = heavy_report(lifts)
    expected = (
        "Job 1001 (Suction): 5350 g, counterweight 1070 g, slow down 3\n"
        "Job 1002 (Magnet): 7000 g, counterweight 1400 g, slow down 5\n"
        "Total counterweight: 2470 g"
    )
    assert report == expected, (
        f"only the two heavy lifts should be listed, in order, then the total of their counterweight.\n"
        f"expected {expected!r}\ngot      {report!r}"
    )


def test_exactly_4500_g_is_not_in_the_report():
    report = heavy_report([(Job(1005, "Hook", [2000, 2100]), 0), (Job(1006, "Magnet", [2000, 2101]), 0)])
    expected = "Job 1006 (Magnet): 4501 g, counterweight 900 g, slow down 3\nTotal counterweight: 900 g"
    assert report == expected, f"a 4500 g lift is not heavy, so only Magnet is listed. expected {expected!r}, got {report!r}"


def test_a_good_day_with_no_heavy_trips():
    report = heavy_report([(Job(1003, "SoftGrip", [450]), 0), (Job(1005, "Hook", [2000, 2100]), 0)])
    assert report == "No heavy lifts today.", f"nothing was heavy, so expected 'No heavy lifts today.', got {report!r}"


def test_no_trips_at_all():
    report = heavy_report([])
    assert report == "No heavy lifts today.", f"an empty day should say 'No heavy lifts today.', got {report!r}"


def test_the_trips_list_is_not_changed():
    lifts = [(suction_job(), 10), (magnet_job(), 0)]
    heavy_report(lifts)
    assert len(lifts) == 2, f"heavy_report must not change the list it was given, it now has {len(lifts)} items"
