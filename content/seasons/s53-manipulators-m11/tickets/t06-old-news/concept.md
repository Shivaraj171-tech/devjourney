**Nobody tells you when a message is missing**

Messages arrive on a **topic**, a named channel that anybody can write to and anybody can listen to. The arm's state comes in by itself. When it stops coming, nothing happens at all. Your variable still holds the last pose and looks perfectly healthy.

**Look at the stamp**

The age of a message is now minus its stamp. An arm that reports every 2 ms and hasn't been heard for 100 ms is in trouble, and so are you.

```python
now = 50.00
for stamp in (49.99, 48.0, 57.0):
    age = now - stamp
    print(round(age, 2), 0 <= age <= 0.1)
# 0.01 True
# 2.0 False
# -7.0 False
```

**A message from the future**

The last one is 7 seconds ahead. The clocks of the two computers disagree, and then no age means anything. That isn't fresh either. A few milliseconds are normal, so allow a little.

**Messages can overtake each other**

On a poor network an old message can arrive after a newer one. Keep the one with the later stamp.

**Not fresh, then stop**

What to do with old news is simple. Don't steer by it. Let the arm come to rest and say why.
