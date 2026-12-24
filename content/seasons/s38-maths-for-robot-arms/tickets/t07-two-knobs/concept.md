**One knob at a time**

The height of the hand depends on two angles, q1 and q2. Hold q2 still, nudge q1, and see how much the height changes. That is the slope for q1. Then hold q1 still and nudge q2. These are **partial derivatives**, written ∂h/∂q1 and ∂h/∂q2. The curly ∂ says the other knob stayed still.

```python
def h(a, b):
    return 3 * a + a * b

n = 1e-6
print(round((h(2 + n, 5) - h(2 - n, 5)) / (2 * n), 3))   # 8.0
print(round((h(2, 5 + n) - h(2, 5 - n)) / (2 * n), 3))   # 2.0
```

**Then add up both effects**

For small turns, each joint adds its own share.

```text
change in height ≈ slope1 × turn1 + slope2 × turn2
```

This is the **chain rule**. It is a dot product of slopes and turns.

**Small turns only**

The slopes themselves change as the arm moves. For a turn of 0.01 rad the prediction is excellent. For a turn of 1 rad it is not. Check a prediction against the real function, with a small turn and with both joints moving.
