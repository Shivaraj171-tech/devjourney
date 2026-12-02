Read the failing check's message: the code returns shelf names where the test expects box labels. The test matches the docstring, so the test is right and the code is wrong. Leave `team_tests/test_shelf_map.py` exactly as Rosa wrote it.
---
In `fragile_boxes`, name the level of each variable: `shelf` is a key of the map (a string like "top"); `box` is one box dictionary from that shelf's list. Which of the two has the label you want in the list?
---
Only the line inside the `if` needs to change. It should append the value stored under the box's `"label"` key instead of the shelf. Write that one expression yourself.
