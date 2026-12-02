**Building a new list**

Often you start with one list and want another: only some of the items, or something about each one. Start with an empty list and `append` to it inside a loop.

```python
temps = [40, 72, 55]
warm = []
for t in temps:
    if t > 50:
        warm.append(t)
print(warm)       # [72, 55]
```

**Positions, not values**

Sometimes you need *where* an item is, not the item itself. Loop over the positions with `range(len(...))`. `range(3)` gives 0, 1 and 2, one number for each item of a three-item list.

```python
for i in range(len(temps)):
    print(i, temps[i])   # 0 40, then 1 72, then 2 55
```

Here the position is the joint number, so the position is what goes into the new list.

**Checking Byte's lists**

Byte often appends the value when the task asks for the position, or the other way round. Both are lists of numbers, so they look alike. Test with a list where the two differ, like `[20, 99]`, where the hot value is 99 and its position is 1.
