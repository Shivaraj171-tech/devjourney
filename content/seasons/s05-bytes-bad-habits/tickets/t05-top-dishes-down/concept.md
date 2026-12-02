**Tuples, unpacking and sorting with key=**

A *tuple* is a small, fixed group of values in round brackets, like `("bolts", 41)`: a box label and its count. `label, count = pair` *unpacks* it into two names, and so does `for label, count in pairs:`. Unpacking only works if each item really has exactly two parts.

`counts.items()` gives a dictionary's (key, value) pairs. `sorted(things, key=f)` sorts by whatever `f` returns for each item.

Think of a race results board: each line is (runner, time). You sort the lines by the time column, but you keep the whole line together.

```python
pairs = [("eggs", 2), ("bolts", 41), ("nuts", 30)]
label, count = pairs[1]
print(label, count)  # bolts 41
def by_count(pair):
    return pair[1]
print(sorted(pairs, key=by_count))  # [('eggs', 2), ('nuts', 30), ('bolts', 41)]
print(sorted(pairs, key=by_count, reverse=True)[0])  # ('bolts', 41)
```

A key can return a tuple too: Python compares the first items, and only looks at the second ones on a tie. `(-count, label)` puts big counts first, then labels A-Z.

**Sorting a dictionary gives keys.** `sorted(counts)` sorts the dictionary's KEYS only, plain strings. `for label, count in ["bolts"]` then tries to unpack the 5 letters of "bolts" into two names: `ValueError: too many values to unpack`.

When an AI explains an error, compare its story with the traceback's last line and the line it points at. If they don't match, trust the traceback.
