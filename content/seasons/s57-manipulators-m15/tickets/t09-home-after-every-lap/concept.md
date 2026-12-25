**The hand is back, the elbows aren't**

The least motion looks at one moment at a time. Whether the arm ends a lap in the pose it began in is nobody's business. In general it doesn't.

Alessandro De Luca's lecture slides on such arms report a seven-joint arm that drove the same loop. In its third round a link touched the person next to it. The hand was on its path all the time.

**Give it a home**

Choose a pose you like, and wish for it all the time:

```text
wish = pull · (home - q)
```

`with_wish` keeps the hand out of it. After a lap or two the arm runs through the same poses each time.

```python
q, home = 57.0, 60.0
for _ in range(5):
    q += 2.0 * (home - q) * 0.1
print(round(q, 2))
# 59.02
```

**Or plan the whole lap**

A better way is to choose the poses for the whole path in advance, so that the last one is the first one. Planners do that, and it takes longer to compute.

For a path that repeats all night, it pays. For a single move, a home is enough.
