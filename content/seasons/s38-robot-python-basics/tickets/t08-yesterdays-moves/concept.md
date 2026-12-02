**Two names, one list**

Giving a list a second name does not copy it. The old name and the new one refer to one list, so a change made through either shows through the other.

```python
a = ["reach"]
b = a
b.append("lift")
print(a)          # ['reach', 'lift']
```

`list(a)` makes a separate copy with the same items.

**A default list is made once**

A default value is created once, when Python reads the `def` line, and every call that leaves the argument out shares that one list.

```python
def add(move, moves=[]):
    moves.append(move)
    return moves

print(add("reach"))   # ['reach']
print(add("lift"))    # ['reach', 'lift']
```

The second call still sees the first call's move.

**The usual fix**

Use `None` as the default and make a new list inside the function. If a list was passed in, copy it with `list(...)` before changing anything, so the caller's list stays as it was.

```python
def add(move, moves=None):
    if moves is None:
        plan = []
    else:
        plan = list(moves)
    plan.append(move)
    return plan
```

**Checking Byte's functions**

Call Byte's function twice in a row and compare the results. Then pass in a list, and print that list afterwards. If either changed, the function shares data it should not.
