Stretching passes and turning fails. Write both matrices on paper and flip each over its diagonal, so rows become columns. Which one changes?
---
The new across value should use the first row, `M[0][0]` and `M[0][1]`. Compare that with the indexes in the code.
---
In `apply`, the off-diagonal entries are in each other's place. The first line should use row 0 twice, and the second line row 1 twice.
