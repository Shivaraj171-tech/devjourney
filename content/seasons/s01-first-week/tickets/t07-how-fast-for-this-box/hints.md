Start with the docstrings. They say what each function claims to do. Then, for each question, find which `return` line the call reaches first.
---
`pick_speed` has four `return` lines. Go through them from the top with the numbers in the question, and stop at the first `if` that is true. The order matters: the fragile check comes before the heavy one.
---
For the case question, look at what `fragile_speed` does to the label before it looks it up. For the maths, work out `20 * 2` first, then `// 3`.
