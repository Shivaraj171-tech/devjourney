**Lists, indexes and loops over a joint log**

A list keeps values in order. Grabby's shoulder log is a list of angles, one per tick.

```python
angles = [0.0, 20.0, 40.0, 20.0]
print(angles[0])     # 0.0, the first reading: indexes start at 0
print(angles[-1])    # 20.0, the last reading
print(len(angles))   # 4
angles.append(0.0)   # one more tick on the end
print(max(angles), min(angles), sum(angles))   # 40.0 0.0 80.0
```

A `for` loop runs its body once for each value it is given. To compare neighbours you need positions, so loop over indexes with `range`.

```python
for i in range(len(angles) - 1):   # i is 0, 1, 2, then 3
    step = angles[i + 1] - angles[i]
    print(i, step)                 # steps of 20.0, 20.0, -20.0, -20.0
```

`range(n)` counts from 0 up to n - 1. Five readings have four gaps between them, so the loop runs `len(angles) - 1` times and `angles[i + 1]` stays inside the list. Run it once more and `i + 1` is 5, past the end: `IndexError: list index out of range`.

**Steps down are negative**

A move down gives a negative step. Add the steps as they are and out-and-back sums to zero, the same as the last angle minus the first. Wear, distance and effort count the size of each step, and `abs(-20.0)` is 20.0.

**Run Byte's loop by hand**

Pick three or four readings with a step down in them and walk the loop on paper. Loops written by Byte go wrong at the ends of the list and on negative numbers more than anywhere else.
