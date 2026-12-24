**A hill to roll down**

Think of the goal as the bottom of a valley and of each post as a steep hill. The hand is a ball that rolls downhill. This is a **potential field**. It needs no map and it is quick, because each step uses only what is near.

**Two arrows**

```text
pull = goal - hand
push = strength · (1/d - 1/reach) / d²  away from the post,   only when d < reach
```

Here d is the distance to the post. The push is zero at `reach` and grows fast close to the post. "Away from the post" is hand minus post. End minus start, as always, and this arrow ends at the hand.

```python
hand, post = (0.3, 0.2), (0.4, 0.2)
print(round(hand[0] - post[0], 2))   # -0.1
```

The post is to the right, so the push goes left.

**The ball can stop too early**

If a post stands exactly between hand and goal, pull and push point against each other. Where they are equally strong the ball rests, short of the goal. That is a **local minimum**. The rule only looks at the ground under its feet, so it can't know that a way around exists.

**What to do about it**

Notice that you are stuck, and say so. Then hand the problem to a planner that sees the whole map, which is the next ticket.
