**None means nothing here**

`None` is Python's value for "no value". Functions often hand it back to say "I looked, and there is nothing", like a search that found no match.

```python
def find(label, shelf):
    for slot in shelf:
        if shelf[slot] == label:
            return slot
    return None

shelf = {"A1": "bolts"}
print(find("bolts", shelf))     # A1
print(find("springs", shelf))   # None
```

**None does not fit where a value is expected**

`None` is not a string, so `"slot " + None` stops with `TypeError: can only concatenate str (not "NoneType") to str`. The error appears where `None` is *used*, which is often a line or two after the place it came from.

**Check for None first**

When a function may hand back `None`, check before you use the result. `is None` is the usual test.

```python
slot = find("springs", shelf)
if slot is None:
    print("not on the shelf")
else:
    print("picking from " + slot)
```

**Checking Byte's handling**

Byte often makes the error go away with `str(slot)`, which turns `None` into the text `"None"`. There is no crash, and the screen says "slot None". Test the missing case and read the whole message.
