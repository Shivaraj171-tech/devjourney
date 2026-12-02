from grabby.status import status_line


def check(battery, expected):
    result = status_line(battery)
    assert result == expected, f"status_line({battery}) should be {expected!r}, got {result!r}"


def test_full_battery():
    check(100, "Grabby ready, battery 100%")


def test_battery_at_87():
    check(87, "Grabby ready, battery 87%")


def test_low_battery():
    check(5, "Grabby ready, battery 5%")
