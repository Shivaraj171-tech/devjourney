**Lists**

A list keeps values in order, between square brackets. Positions start at 0.

```python
weights = [2500, 2500, 900]
print(len(weights))   # 3, how many boxes
print(weights[0])     # 2500, the first box
```

**A for loop visits each item**

A `for` loop runs its indented lines once for each item, in order. The loop variable holds the current item.

```python
for w in weights:
    print(w)          # 2500, then 2500, then 900
```

To count instead, loop over `range(n)`, which gives 0, 1, 2 and so on, stopping before n: `range(3)` is 0, 1, 2.

**Adding up as you go**

To total a list, start a variable at 0 before the loop and add each item inside it.

```python
total = 0
for w in weights:
    total = total + w   # 2500, then 5000, then 5900
print(total)            # 5900
```

Write `total = w` instead and each pass throws the old total away, leaving only the last item. `sum(weights)` gives the same total in one step.

**Checking Byte's loops**

Walk the loop by hand with two or three small numbers and write down the variable after each pass. If a total ever goes down, something is being replaced instead of added.
