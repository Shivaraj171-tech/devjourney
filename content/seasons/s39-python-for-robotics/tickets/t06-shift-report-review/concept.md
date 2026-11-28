**Functions as values: `key=`, `lambda` and passing a function in**

In Python a function is a value like any other. Without brackets, `travel` is the function itself, and you can hand it to another function. With brackets, `travel(log)` runs it now and gives you its result.

```python
def each(logs, measure):
    return [measure(log) for log in logs]

logs = [[0, 40, 0], [0, 90]]
print(each(logs, max))   # [40, 90]: max is called once per log
print(each(logs, len))   # [3, 2]
```

`max`, `min` and `sorted` take a `key`: a function that turns each item into the number to compare by. `lambda` writes a one-line function on the spot, with no name and no `return`.

```python
joints = [("shoulder", [0, 40, 0]), ("elbow", [0, 90])]
top = max(joints, key=lambda joint: joint[1][-1])   # compare by the last angle
print(top[0])                                       # elbow
print(sorted([3, -5, 1], key=abs))                  # [1, 3, -5]
print(sorted([3, -5, 1], key=abs, reverse=True))    # [-5, 3, 1]
```

Manipulators code uses this to find the biggest diagonal entry of a matrix: `max(range(3), key=lambda k: R[k][k])`.

**Brackets run the function**

`each(logs, max())` fails before `each` even starts: `max()` is called there and then, with nothing to compare. Pass `max`, without brackets, and `each` calls it later on every log.

**Reviewing Byte's keys**

For each `key=`, say out loud what it gives back for one real item. Then check which end `sorted` puts first.
