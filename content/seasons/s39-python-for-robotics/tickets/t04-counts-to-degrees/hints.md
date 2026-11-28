Start with `counts_to_degrees`. A full turn is 360° and 4000 counts, so one count is 360 / 4000 of a degree. Write it for a single count `c` first, on paper. Then wrap it in square brackets with `for c in counts` after it.
---
`ticks_off_target` needs the tick number, so loop with `enumerate(errors)`: each pass gives you a tick and its error. A comprehension can keep only some values with an `if` at the end. Which ticks do you keep? Watch tick 2 in the check that fails: it is 2.0 behind, which is a negative error.
---
The shape of the second one is `[tick for tick, error in enumerate(errors) if ...]`. The condition has to be true for 1.5 and for -2.0 when the tolerance is 1.0, and false for exactly 1.0. Compare the size of the error with the tolerance, not the error itself.
