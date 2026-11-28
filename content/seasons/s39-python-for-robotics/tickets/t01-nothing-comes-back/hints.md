Run the checks and read the first failure. `max_reach()` printed 1.8, so the sum is right. What does the caller get back from it? Picture `r = max_reach()` followed by `print(r)`.
---
`print` writes a value on the screen, and that is all it does. A function that ends without a `return` line gives back `None`, and `1.5 <= None` is the `TypeError`. `can_reach` needs the number itself.
---
In `max_reach`, change the line that shows the reach: hand the variable `reach` back to the caller instead of printing it. `can_reach` is fine as it is.
