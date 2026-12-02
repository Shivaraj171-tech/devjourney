"""Our own tests for must_stop (grabby/safety.py).

The rule: Grabby must stop when anything is 200 mm or closer.
Anything farther away than that, and it keeps moving.

A test is a plain function whose name starts with test_. It calls the code
and uses `assert` to say what the answer must be. If the code is wrong, the
assert fails and the test goes red.

CI runs every test in this file against the real must_stop (they must
all pass) and against broken versions of it (at least one must fail).
"""

from grabby.safety import must_stop


def test_far_obstacle_keeps_moving():
    stop = must_stop(1000)
    assert stop == False, f"something 1000 mm away is far enough to keep moving, got {stop}"


def test_exactly_200_mm_stops():
    stop = must_stop(200)
    assert stop == True, f"something exactly 200 mm away should stop Grabby, got {stop}"


def test_just_beyond_200_mm_keeps_moving():
    stop = must_stop(201)
    assert stop == False, f"201 mm is farther than 200 mm, so Grabby should keep moving, got {stop}"


def test_very_close_obstacle_stops():
    stop = must_stop(50)
    assert stop == True, f"something 50 mm away should stop Grabby, got {stop}"
