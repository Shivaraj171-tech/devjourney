**First one, then the other**

A wish says "somewhat in that direction". A second **task** says exactly how much: the last link shall turn at 0 rad/s.

Put them in order. The first task gets what it needs. The second gets whatever the spare joint can still do, and nothing that disturbs the first. This is called **task priority**.

**What the first task did already**

Moving the hand turns all three joints, and that turns the last link too. So before you use the spare joint, ask what the second number is **already** doing:

```text
share = (wanted - already) / gain
```

`gain` is what the spare motion changes per unit.

```python
wanted, already, gain = 0.0, 0.3, 1.5
share = (wanted - already) / gain
print(share, already + share * gain)
# -0.2 0.0
```

Without `already`, a wanted 0 gives a share of 0. Then nobody holds the cup.

**When the spare joint can't**

If `gain` is close to zero, the spare motion doesn't change the second number. Dividing by it gives huge speeds. So leave the second task alone at that moment.

Better than a hard limit is damping, as in Module 4: the second task then fades out and doesn't jump.
