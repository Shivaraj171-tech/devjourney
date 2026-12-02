Start at the last line of the traceback: `ZeroDivisionError: division by zero`. Then look at the line just above it. Which line of `grabby/grip.py` divides, and what is `len(scores)` for a cup fitted today?
---
The traceback shows `grip_label` (line 19) calling `average_grip`, which divides by `len(scores)`. `grip_label` *does* check for an empty list, but look at the order: the check comes too late, after the average has already been calculated.
---
In `grip_label`, move the empty-list check (and its `return`) above the line that works out the average, so new cups return before any dividing happens.
