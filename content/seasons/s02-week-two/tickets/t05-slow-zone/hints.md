The new `slow_down` function and the Speed line are correct (try 499 mm and 500 mm). Look at the *other* changed lines. Byte's PR description mentions something it did "while it was in there".
---
Check the changed line in `must_stop` against the rule at the top of the file with something exactly 200 mm away. Have you seen this bug before?
---
Flag line 9 of `grabby/safety.py`: `<` should still be `<=`, so that 200 mm or closer stops the arm. That's the only problem; leave the rest unflagged.
