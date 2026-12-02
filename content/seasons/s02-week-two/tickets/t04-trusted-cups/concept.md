**Boolean logic**

A *boolean* is a value that is either `True` or `False`. You can combine conditions with three words: `and` (both must be true), `or` (at least one must be true) and `not` (flips true and false).

Think of Grabby's start button: the arm moves if the safety door is closed **and** someone pressed start. If the rule said "or", pressing start with the door open would move the arm.

```python
door_closed = True
start_pressed = False
print(door_closed and start_pressed)  # False
print(door_closed or start_pressed)   # True
print(not start_pressed)              # True
boxes = []
print(len(boxes) > 0 and boxes[0] == "glass")  # False
```

`and` stops as soon as it finds a `False`, so in the last line `boxes[0]` never runs and there's no crash. This is called *short-circuiting*.

**"Both" means both.** When a rule says "both", make sure *every* part is actually in your condition. And remember that the order of the parts matters: the left side is checked first.
