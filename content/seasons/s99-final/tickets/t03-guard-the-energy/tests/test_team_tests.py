"""CI for YOUR tests: it runs the tests in team_tests/test_energy.py against
the real wh_for_job and against Byte's four earlier versions of it.

Good tests pass on the real code AND fail on every one of Byte's versions.
"""

import sys

import battery.energy
import team_tests.test_energy as your_tests

REAL = battery.energy.wh_for_job


def byte_monday(total_g, gripper_lifts):
    """Monday: <= instead of <, so exactly 500 g costs nothing."""
    if total_g <= 500:
        return 0
    wh = total_g // 100
    return wh * 2 if gripper_lifts >= 5000 else wh


def byte_tuesday(total_g, gripper_lifts):
    """Tuesday: round() instead of dropping the leftover grams, so 1299 g costs 13."""
    if total_g < 500:
        return 0
    wh = round(total_g / 100)
    return wh * 2 if gripper_lifts >= 5000 else wh


def byte_wednesday(total_g, gripper_lifts):
    """Wednesday: compared the wear to "Worn", so no job ever costs double."""
    if total_g < 500:
        return 0
    wh = total_g // 100
    if battery.energy.wear(gripper_lifts) == "Worn":
        wh *= 2
    return wh


def byte_thursday(total_g, gripper_lifts):
    """Thursday: > instead of >=, so exactly 5000 lifts isn't worn."""
    if total_g < 500:
        return 0
    wh = total_g // 100
    return wh * 2 if gripper_lifts > 5000 else wh


def find_your_tests():
    """Every test_ function in team_tests/test_energy.py, by name."""
    return {name: func for name, func in vars(your_tests).items() if name.startswith("test_") and callable(func)}


def run_your_tests(version):
    """Run all your tests with wh_for_job swapped for `version`.

    Returns {test name: problem} for every test that failed (empty if all passed).
    """
    swapped = []
    for name, module in list(sys.modules.items()):
        if module is None or not (name == "battery" or name.startswith(("battery.", "team_tests"))):
            continue
        for attr, value in list(vars(module).items()):
            if value is REAL:
                setattr(module, attr, version)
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
            setattr(module, attr, REAL)
    return failed


def check_caught(version, day):
    failed = run_your_tests(version)
    assert failed, f"Your tests didn't notice Byte's {day} version. Every one of your tests still passed on it."


def test_you_have_at_least_three_tests():
    names = sorted(find_your_tests())
    assert len(names) >= 3, f"team_tests/test_energy.py needs at least 3 test functions, found {len(names)}: {names}"


def test_your_tests_pass_on_the_real_code():
    failed = run_your_tests(REAL)
    assert not failed, f"Your tests should all pass on the real wh_for_job, but these failed: {failed}"


def test_your_tests_catch_mondays_version():
    check_caught(byte_monday, "Monday")


def test_your_tests_catch_tuesdays_version():
    check_caught(byte_tuesday, "Tuesday")


def test_your_tests_catch_wednesdays_version():
    check_caught(byte_wednesday, "Wednesday")


def test_your_tests_catch_thursdays_version():
    check_caught(byte_thursday, "Thursday")
