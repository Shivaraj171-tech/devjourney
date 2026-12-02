"""Tests for grabby/stickers.py.

The first four tests were written when the sticker was merged, and they
all passed then. The last one is Leo's report that Byte just fixed.
"""

from grabby.job import Job
from grabby.stickers import display_name, heavy_sticker


def test_name_typed_with_a_capital_stays_the_same():
    name = display_name("Sam")
    assert name == "Sam", f"display_name('Sam') should be 'Sam', got {name!r}"


def test_names_with_capitals_inside_keep_them():
    name = display_name("McKenzie")
    assert name == "McKenzie", (
        f"display_name('McKenzie') should stay 'McKenzie' (names are shown as typed), got {name!r}"
    )


def test_two_part_names_keep_both_capitals():
    name = display_name("Ana Lucia")
    assert name == "Ana Lucia", f"display_name('Ana Lucia') should stay 'Ana Lucia', got {name!r}"


def test_sticker_uses_the_name_as_typed():
    text = heavy_sticker(Job(1004, "DeShawn", [2500, 2000]), 10)
    expected = (
        "Heavy parcel for DeShawn! Job 1004 weighs 5350 g. "
        "Grabby moved it 3 degrees per second slower, with 1070 g of counterweight on its base."
    )
    assert text == expected, f"expected {expected!r}, got {text!r}"


def test_lowercase_name_gets_a_capital_first_letter():
    """Leo's report: customers who type "sam" got "Heavy parcel for sam!"."""
    name = display_name("sam")
    assert name == "Sam", f"display_name('sam') should be 'Sam', got {name!r}"


def test_light_parcel_gets_no_sticker():
    text = heavy_sticker(Job(1005, "Sam", [2000, 2100]))
    assert text is None, f"4100 g of boxes plus the 400 g carton is 4500 g, not heavy, so no sticker (None), got {text!r}"
