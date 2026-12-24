"""Tests for grabby/notices.py.

The first four tests were written when the notice was merged, and they
all passed then. The last one is Leo's report that Byte just fixed.
"""

from grabby.job import Job
from grabby.notices import display_name, heavy_notice


def test_name_typed_with_a_capital_stays_the_same():
    name = display_name("Suction")
    assert name == "Suction", f"display_name('Suction') should be 'Suction', got {name!r}"


def test_names_with_capitals_inside_keep_them():
    name = display_name("SoftGrip")
    assert name == "SoftGrip", (
        f"display_name('SoftGrip') should stay 'SoftGrip' (names are shown as typed), got {name!r}"
    )


def test_two_part_names_keep_both_capitals():
    name = display_name("Soft Jaws")
    assert name == "Soft Jaws", f"display_name('Soft Jaws') should stay 'Soft Jaws', got {name!r}"


def test_notice_uses_the_name_as_typed():
    text = heavy_notice(Job(1004, "TwoJaw", [2500, 2000]), 10)
    expected = (
        "Heavy lift with TwoJaw! Job 1004 weighs 5350 g. "
        "Grabby moves 3 degrees per second slower, with 1070 g of counterweight on its base."
    )
    assert text == expected, f"expected {expected!r}, got {text!r}"


def test_lowercase_name_gets_a_capital_first_letter():
    """Leo's report: a shift that typed "suction" got "Heavy lift with suction!"."""
    name = display_name("suction")
    assert name == "Suction", f"display_name('suction') should be 'Suction', got {name!r}"


def test_light_lift_gets_no_notice():
    text = heavy_notice(Job(1005, "Suction", [2000, 2100]))
    assert text is None, f"4100 g of boxes plus the 400 g gripper is 4500 g, not heavy, so no notice (None), got {text!r}"
