**A random way has random kinks**

Each kink is there because a dart fell there. Very few of them are there because of a post.

**Jump as far as you can see**

Stand on the first pose. Look from the end of the way backwards for the furthest pose you can reach with one free move. Go there and drop everything in between. Repeat until you stand on the last pose.

```text
way:     A B C D E F G        A to G hits, A to F hits, A to E is free
result:  A E ...              now look from E: G is free
result:  A E G
```

**Why it can only get shorter**

A straight line between two points is the shortest there is. Each jump replaces a detour with a straight line, so the total never grows. It doesn't have to be the best way of all, though. If the tree went round the left end of a band, no shortcut brings it to the right end.

**The next pose always counts as free**

The way was checked when it was built, so one pose further is always allowed. That guarantees that the loop moves on.

```python
way = ["A", "B", "C", "D"]
print([way[j] for j in range(len(way) - 1, 0, -1)])   # ['D', 'C', 'B']
```

**Two promises to test**

Every move of the result is free, and first and last pose are unchanged.
