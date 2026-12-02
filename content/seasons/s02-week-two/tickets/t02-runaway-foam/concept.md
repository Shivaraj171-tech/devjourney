**Side effects**

A function's *result* is what it returns. A *side effect* is anything else it changes along the way, such as adding an item to a list that was passed in. Some side effects are the whole point (like `.append()` building the hot-joints list in week one). Others are accidents.

Imagine asking a friend to add up the weights on your packing list, and they hand it back with "foam: 300" written at the bottom. You got your answer, but your list is now wrong.

```python
def total_with_lid(weights):
    weights.append(80)  # an 80 g lid
    return sum(weights)

tray = [500, 300]
print(total_with_lid(tray))  # 880
print(tray)                  # [500, 300, 80]  <- the tray changed!
```

The caller only wanted a number, but their `tray` now contains a lid that was never loaded.

If calling a function twice gives two different answers, or your data looks different afterwards, look for a line that changes an input (like `.append()`) when the function only needed to *read* it.
