**Lists**

A list keeps values in order, between square brackets.

```python
weights = [2500, 2500, 900]
print(len(weights))   # 3, how many boxes
print(weights[0])     # 2500, the first: counting starts at 0
```

**A for loop visits each item**

A `for` loop runs its indented lines once for each item in a list. The loop variable holds the current item.

```python
for w in weights:
    print(w)          # 2500, then 2500, then 900
```

**Adding up as you go**

To total a list, start a variable at 0 before the loop and add each item to it inside the loop. The variable carries the running total from one pass to the next.

```python
total = 0
for w in weights:
    total = total + w   # 2500, then 5000, then 5900
print(total)            # 5900
```

Write `total = w` instead and each pass throws the old total away. After the loop it holds only the last item. Python's built-in `sum(weights)` gives the same total in one step.

**Checking Byte's loops**

Walk the loop by hand with two or three small numbers. Write down the variable after each pass. If a total ever goes down, something is being replaced instead of added.
