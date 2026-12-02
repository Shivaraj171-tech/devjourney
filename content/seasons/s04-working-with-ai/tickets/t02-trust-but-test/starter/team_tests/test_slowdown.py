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


# TODO: add tests of your own below, one for each part of the spec (and its edges).
