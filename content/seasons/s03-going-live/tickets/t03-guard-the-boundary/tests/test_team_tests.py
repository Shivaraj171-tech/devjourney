"""CI for YOUR tests: it runs the tests in team_tests/test_safety.py against
the real must_stop and against broken versions of it ("mutants").

Good tests pass on the real code AND fail on every broken version.
"""

import sys

import grabby.safety
import team_tests.test_safety as your_tests

REAL_MUST_STOP = grabby.safety.must_stop


def bytes_bug(distance_mm):
    """Byte's "tidy-up" from the slow-zone PR: < instead of <=."""
    return distance_mm < 200


def never_stops(distance_mm):
    """Someone deleted the safety stop."""
    return False


def always_stops(distance_mm):
    """Someone made Grabby stop for everything, however far away."""
    return True


def threshold_typo(distance_mm):
    """A typo in the stop distance: 250 mm instead of 200 mm."""
    return distance_mm <= 250


def find_your_tests():
    """Every test_ function in team_tests/test_safety.py, by name."""
    return {name: func for name, func in vars(your_tests).items() if name.startswith("test_") and callable(func)}


def run_your_tests(stop_function):
    """Run all your tests with must_stop swapped for stop_function.

    Returns {test name: problem} for every test that failed (empty if all passed).
    The swap covers `from grabby.safety import must_stop` and `import grabby.safety`.
    """
    swapped = []
    for name, module in list(sys.modules.items()):
        if module is None or not (name == "grabby" or name.startswith(("grabby.", "team_tests"))):
            continue
        for attr, value in list(vars(module).items()):
            if value is REAL_MUST_STOP:
                setattr(module, attr, stop_function)
                swapped.append((module, attr))
    failed = {}
    try:
        for name, test in find_your_tests().items():
            try:
                test()
            except Exception as exc:
                failed[name] = f"{type(exc).__name__}: {exc}"
    finally:
        for module, attr in swapped:
            setattr(module, attr, REAL_MUST_STOP)
    return failed


def check_caught(stop_function, what):
    failed = run_your_tests(stop_function)
    assert failed, (
        f"Your tests didn't notice this bug: {what}. Every one of your tests still passed. "
        f"Add a test with a distance where this broken version gives the wrong answer."
    )


def test_you_have_at_least_two_tests():
    names = sorted(find_your_tests())
    assert len(names) >= 2, (
        f"team_tests/test_safety.py should have at least 2 test functions (names starting with test_), "
        f"found {len(names)}: {names}"
    )


def test_your_tests_pass_on_the_real_code():
    failed = run_your_tests(REAL_MUST_STOP)
    assert not failed, (
        f"Your tests should all pass on the real must_stop, but these failed: {failed}. "
        f"Check the answers you expect: 200 mm or closer stops (True), farther keeps moving (False)."
    )


def test_your_tests_catch_the_tidy_up_bug():
    check_caught(bytes_bug, "Byte's < instead of <=, so something exactly 200 mm away doesn't stop Grabby")


def test_your_tests_catch_the_stop_going_missing():
    check_caught(never_stops, "Grabby never stops, even for something 50 mm away")


def test_your_tests_catch_stopping_for_everything():
    check_caught(always_stops, "Grabby stops for everything, even something 1000 mm away")


def test_your_tests_catch_a_threshold_typo():
    check_caught(threshold_typo, "the stop distance is 250 mm, so something 201 mm away stops Grabby")
