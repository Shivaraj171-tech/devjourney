"""CI for the shelf map: the code must be right, Rosa's tests must pass on it,
and Rosa's tests must still catch Byte's bug (so editing them to agree with
the code doesn't count as a fix)."""

import sys

import grabby.shelf_map
import team_tests.test_shelf_map as rosa_tests
from grabby.shelf_map import SHELVES, fragile_boxes

REAL_FRAGILE_BOXES = grabby.shelf_map.fragile_boxes


def bytes_fragile_boxes(shelves):
    """Byte's version: it saves the SHELF instead of the box's label."""
    labels = []
    for shelf in shelves:
        for box in shelves[shelf]:
            if box["fragile"]:
                labels.append(shelf)
    return labels


def run_rosa_tests():
    """Run every test_ function in team_tests/test_shelf_map.py. Returns {name: problem} for the failures."""
    failed = {}
    for name, test in vars(rosa_tests).items():
        if name.startswith("test_") and callable(test):
            try:
                test()
            except Exception as exc:
                failed[name] = f"{type(exc).__name__}: {exc}"
    return failed


def test_fragile_boxes_on_the_real_shelves():
    labels = fragile_boxes(SHELVES)
    expected = ["glass_jars", "eggs", "bulbs"]
    assert labels == expected, f"expected the box LABELS {expected}, got {labels}"


def test_a_shelf_with_two_fragile_boxes():
    shelves = {
        "top": [
            {"label": "vase", "weight": 800, "fragile": True},
            {"label": "washers", "weight": 900, "fragile": False},
            {"label": "plates", "weight": 850, "fragile": True},
        ],
    }
    labels = fragile_boxes(shelves)
    assert labels == ["vase", "plates"], f"both fragile boxes, in shelf order: expected ['vase', 'plates'], got {labels}"


def test_empty_shelves_and_no_fragile_boxes():
    shelves = {
        "top": [],
        "middle": [
            {"label": "screws", "weight": 450, "fragile": False},
            {"label": "cups", "weight": 100, "fragile": True},
        ],
        "bottom": [{"label": "nails", "weight": 600, "fragile": False}],
    }
    labels = fragile_boxes(shelves)
    assert labels == ["cups"], f"only the cups are fragile: expected ['cups'], got {labels}"


def test_rosa_tests_pass_on_your_code():
    failed = run_rosa_tests()
    assert not failed, f"Rosa's tests in team_tests/test_shelf_map.py must pass on your code, but these failed: {failed}"


def test_rosa_tests_still_catch_bytes_bug():
    swapped = []
    for name, module in list(sys.modules.items()):
        if module is None or not (name == "grabby" or name.startswith(("grabby.", "team_tests"))):
            continue
        for attr, value in list(vars(module).items()):
            if value is REAL_FRAGILE_BOXES:
                setattr(module, attr, bytes_fragile_boxes)
                swapped.append((module, attr))
    try:
        failed = run_rosa_tests()
    finally:
        for module, attr in swapped:
            setattr(module, attr, REAL_FRAGILE_BOXES)
    assert failed, (
        "Rosa's tests all pass on Byte's broken fragile_boxes (the one that lists shelves), "
        "so they can't catch it any more. Was a test edited to agree with the code? Put back what the spec says."
    )
