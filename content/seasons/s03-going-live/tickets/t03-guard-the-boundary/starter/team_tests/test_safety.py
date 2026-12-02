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


# TODO: add tests of your own below.
