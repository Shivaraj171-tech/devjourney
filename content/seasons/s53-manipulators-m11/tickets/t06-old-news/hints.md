Write down the three cases when `fresh` has to say no: nothing heard yet, too old, too far in the future.
---
In `heard`, compare the new message's stamp with the one you hold. Keep the later one.
---
`fresh` returns False when `self.state` is None. Otherwise compute `age = now - self.state.stamp` and return whether it lies between -AHEAD and MAX_AGE.
