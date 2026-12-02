"""Our own tests for the shelf map (grabby/shelf_map.py), written by Rosa.

CI runs these on every pull request. If one goes red, the CODE is wrong
until someone shows that the test is: a test only changes when the spec does.
"""

from grabby.shelf_map import SHELVES, fragile_boxes, weight_of


def test_weight_of_a_box():
    weight = weight_of(SHELVES, "glass_jars")
    assert weight == 1050, f"glass_jars weighs 1050 g, got {weight}"


def test_weight_of_a_box_we_dont_have():
    weight = weight_of(SHELVES, "anvil")
    assert weight is None, f"there's no anvil on the shelves, so expected None, got {weight}"


def test_fragile_boxes_from_every_shelf():
    labels = fragile_boxes(SHELVES)
    expected = ["glass_jars", "eggs", "bulbs"]
    assert labels == expected, f"expected {expected}, got {labels}"
