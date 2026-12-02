**Reading unfamiliar code**

Most of a developer's day is spent reading code someone else (or an AI) wrote. Think of a robot's manual: you check what a part does, what goes into it, and which step makes the decision.

A simple 3-step strategy:

1. **Start from the function name and docstring** (the text in triple quotes under `def`). They tell you what the code *claims* to do.
2. **Follow the inputs.** For each parameter (the names in the `def` brackets), see where it's used.
3. **Find where the value is computed.** Look for the `return` lines, then trace backwards.

One new bit of Python you'll meet today: `text.upper()` gives an ALL-CAPS copy of a string, so `"glass".upper()` is `"GLASS"`. The original string is not changed. And remember `//` from the sensor ticket: it divides and rounds **down**, so `40 // 3` is `13`.

```python
def lift_time(weight_g, seconds_per_kg):
    """Seconds Grabby needs to lift a box."""
    if weight_g <= 0:
        return 0
    return weight_g * seconds_per_kg // 1000

print(lift_time(2500, 2))  # 5  (2500 * 2 is 5000, // 1000 gives 5)
```

**Every way out of the function**

An early `return` (like the `weight_g <= 0` line) can end a function before the "main" calculation runs. Always check every way out of a function, not just the last line.

Check an AI's summary of code with these 3 steps; early returns are easy to miss.
