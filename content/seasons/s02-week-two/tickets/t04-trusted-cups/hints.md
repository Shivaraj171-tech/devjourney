The docstring has two conditions that must *both* be true. Byte's draft only checks one of them. How would you check how many scores there are?
---
Python's `and` combines two conditions: `a and b` is `True` only when both are `True`. It also checks from left to right and stops at the first `False`, so if the "enough scores" check comes first, `average_grip` never runs on an empty list.
---
Make the `return` line one condition joined with `and`: first the number of scores against `TRUSTED_MIN_TESTS`, then the existing average check. Keep that order, so the count guards the average.
