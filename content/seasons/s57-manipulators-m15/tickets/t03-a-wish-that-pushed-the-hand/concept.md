**Do the job, then the wish**

The hand's speed is the **job**. Everything else is a **wish**: stay away from a joint's stop, keep the elbow clear, come back to a comfortable pose. A wish is written as three joint speeds.

Added just like that, a wish moves the hand. So take out of it whatever the hand would notice.

**Take off the harm**

What would the wish do to the hand? J times wish. Which joint speeds would do the same with the least motion? `least(J, J · wish)`. Take those off:

```text
speeds = least(J, v) + wish - least(J, J · wish)
```

In books it reads q̇ = J⁺v + (I - J⁺J)·z. It is the same thing.

```python
J_wish, back = 0.3, 0.3   # the hand's speed from the wish, and from what we take off
v = 0.1
print(round(v + J_wish - back, 2))
# 0.1
```

**What becomes of a wish**

With one joint to spare only a single direction is left over. A wish at right angles to it is lost completely. That isn't a fault. The arm can't do both, and the job comes first.

So look at whether a wish does anything before you wonder about its size.
