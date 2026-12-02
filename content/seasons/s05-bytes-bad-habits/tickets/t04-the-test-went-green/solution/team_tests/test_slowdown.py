"""Our own tests for heavy_slowdown (grabby/slowdown.py), written from Rosa's spec.

The spec (SPEC-41):
  - 4500 g or less:   not heavy, no slowdown (0)
  - 4501 to 6000 g:   slow down by 3 degrees per second
  - more than 6000 g: slow down by 5 degrees per second

Write the tests from the SPEC, not from Byte's code: if you copy the code's
logic into your tests, they will agree with its mistakes.

CI runs every test in this file against the real heavy_slowdown (they must
all pass) and against other versions of it (at least one must fail).
"""

from grabby.slowdown import heavy_slowdown


def test_light_trip_gets_no_slowdown():
    slow = heavy_slowdown(3000)
    assert slow == 0, f"a 3000 g trip is not heavy and should get no slowdown, got {slow}"


def test_exactly_4500_g_is_not_heavy():
    slow = heavy_slowdown(4500)
    assert slow == 0, f"4500 g is not heavy yet, so no slowdown, got {slow}"


def test_4501_g_gets_the_small_slowdown():
    slow = heavy_slowdown(4501)
    assert slow == 3, f"4501 g is heavy: slow down by 3, got {slow}"


def test_exactly_6000_g_gets_the_small_slowdown():
    slow = heavy_slowdown(6000)
    assert slow == 3, f"6000 g is still the small slowdown (3), got {slow}"


def test_6001_g_gets_the_big_slowdown():
    slow = heavy_slowdown(6001)
    assert slow == 5, f"more than 6000 g gets the big slowdown (5), got {slow}"
