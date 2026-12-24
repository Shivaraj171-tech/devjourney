"""CI for YOUR tests: it runs the tests in team_tests/test_slowdown.py against
the real heavy_slowdown and against other versions of it, including the
attempts Byte threw away this morning.

Good tests pass on the real code AND fail on every wrong version.
"""

import sys

import grabby.slowdown
import team_tests.test_slowdown as your_tests

REAL_HEAVY_SLOWDOWN = grabby.slowdown.heavy_slowdown


def bytes_attempt_1(payload_g):
    """Byte's first attempt: >= 4500, so a lift of exactly 4500 g already slows down."""
    if payload_g > 6000:
        return 5
    if payload_g >= 4500:
        return 3
    return 0


def bytes_attempt_2(payload_g):
    """Byte's second attempt: >= 6000, so exactly 6000 g gets the big slowdown."""
    if payload_g >= 6000:
        return 5
    if payload_g > 4500:
        return 3
    return 0


def swapped_amounts(payload_g):
    """The two slowdowns the wrong way round."""
    if payload_g > 6000:
        return 3
    if payload_g > 4500:
        return 5
    return 0


def no_big_slowdown(payload_g):
    """Someone forgot the big slowdown: every heavy lift slows down by 3."""
    if payload_g > 4500:
        return 3
    return 0


def find_your_tests():
    """Every test_ function in team_tests/test_slowdown.py, by name."""
    return {name: func for name, func in vars(your_tests).items() if name.startswith("test_") and callable(func)}


def run_your_tests(slowdown_function):
    """Run all your tests with heavy_slowdown swapped for slowdown_function.

    Returns {test name: problem} for every test that failed (empty if all passed).
    The swap covers `from grabby.slowdown import heavy_slowdown` and `import grabby.slowdown`.
    """
    swapped = []
    for name, module in list(sys.modules.items()):
        if module is None or not (name == "grabby" or name.startswith(("grabby.", "team_tests"))):
            continue
        for attr, value in list(vars(module).items()):
            if value is REAL_HEAVY_SLOWDOWN:
                setattr(module, attr, slowdown_function)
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
            setattr(module, attr, REAL_HEAVY_SLOWDOWN)
    return failed


def check_caught(slowdown_function, what):
    failed = run_your_tests(slowdown_function)
    assert failed, (
        f"Your tests didn't notice this wrong version: {what}. Every one of your tests still passed. "
        f"Add a test with a payload where this version gives a different slowdown than the spec says."
    )


def test_you_have_at_least_three_tests():
    names = sorted(find_your_tests())
    assert len(names) >= 3, (
        f"team_tests/test_slowdown.py should have at least 3 test functions (names starting with test_), "
        f"found {len(names)}: {names}"
    )


def test_your_tests_pass_on_the_real_code():
    failed = run_your_tests(REAL_HEAVY_SLOWDOWN)
    assert not failed, (
        f"Your tests should all pass on the real heavy_slowdown, but these failed: {failed}. "
        f"Check your expected numbers against the spec: 4500 or less is 0, 4501 to 6000 is 3, more than 6000 is 5."
    )


def test_your_tests_catch_bytes_first_attempt():
    check_caught(bytes_attempt_1, "Byte's first attempt, where a lift of exactly 4500 g already slows down by 3")


def test_your_tests_catch_bytes_second_attempt():
    check_caught(bytes_attempt_2, "Byte's second attempt, where exactly 6000 g gets the big slowdown of 5")


def test_your_tests_catch_swapped_amounts():
    check_caught(swapped_amounts, "the two slowdowns swapped (5 for a bit heavy, 3 for very heavy)")


def test_your_tests_catch_a_missing_big_slowdown():
    check_caught(no_big_slowdown, "every heavy lift slows down by 3, even a 9000 g one")
