**Functions hand values back with `return`**

A function takes values in through its brackets and hands one value back through `return`. The caller catches that value and can store it, compare it or pass it on.

```python
def reach(upper, fore):
    return upper + fore

r = reach(1.0, 0.8)   # r is 1.8
print(r <= 2.0)       # True
```

`print` does something else. It writes text on the screen for a person to read, and the caller gets nothing from it. A function that ends without `return` gives back `None`, Python's value for "nothing here".

```python
def shown(upper, fore):
    print(upper + fore)   # 1.8 appears on the screen

s = shown(1.0, 0.8)
print(s)                  # None
```

**A printed number looks like a result**

The screen shows 1.8 either way, so the bug hides until some code uses the value. Then `1.5 <= None` stops with `TypeError: '<=' not supported`. When an error mentions `None` or `NoneType`, look for a function that never hands its value back.

A function can hand back two values at once. `return x, y` gives the caller a pair, and `x, y = position()` unpacks it into two names. Grabby's code does this on nearly every page.

**Look at what comes back, not at what prints**

To check one of Byte's functions, call it and look at the value: `print(repr(max_reach()))`. If that line says `None`, the function never returns anything.
