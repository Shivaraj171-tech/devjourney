**Test with something new**

A copy that has memorised everything makes no error on its own examples. That says nothing about tomorrow. So put some examples aside, learn from the rest, and test with the ones the copy hasn't seen.

**Moments have twins**

A recording holds many moments per second. The one before and the one after look almost the same, with almost the same step.

Put every fifth **moment** aside, and its neighbours stay in the learning set. The copy finds the twin and gets full marks. It is an exam with the answers in the book.

**Whole recordings**

Put whole **recordings** aside. Then every tested moment comes from a run the copy knows nothing about, as on a new day.

```python
runs = ["a", "b", "c", "d", "e", "f"]
print([r for i, r in enumerate(runs) if i % 5 == 0], [r for i, r in enumerate(runs) if i % 5])
# ['a', 'f'] ['b', 'c', 'd', 'e']
```

The error it reports gets larger. The copy hasn't become worse. The number has become honest.
