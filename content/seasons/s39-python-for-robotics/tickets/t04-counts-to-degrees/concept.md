**List comprehensions: a new list from an old one, in one line**

Robot code is full of loops that build a list from another list. Convert every reading. Keep only the readings over a limit. The loop always has the same shape.

```python
counts = [0, 1000, 2000]
degrees = []
for c in counts:
    degrees.append(c * 360 / 4000)
print(degrees)   # [0.0, 90.0, 180.0]
```

A list comprehension says the same thing in one line. Read it left to right: "c times 360 over 4000, for each c in counts".

```python
degrees = [c * 360 / 4000 for c in counts]
```

Put an `if` at the end to keep only some values. Anything that works in a `for` loop works here, including `zip` and `enumerate`:

```python
big = [d for d in degrees if d > 45]                 # [90.0, 180.0]
errors = [a - t for t, a in zip([0, 90], [1, 88])]   # [1, -2]
late = [i for i, e in enumerate(errors) if e < 0]    # [1]
```

The Robotics Lab and Manipulators code builds most of its lists like this, and nests them: `[[0.0 for j in range(3)] for i in range(3)]` is a 3 by 3 grid of zeros.

**An `if` that only looks one way**

`e > 1.0` keeps errors that are too far ahead and drops every one that is too far behind. When "off by more than" means either way, compare the size: `abs(e) > 1.0`.

**Testing Byte's comprehension**

Give it a list with a negative value, a value exactly at the limit and an empty list. Those are the three inputs its filters miss.
