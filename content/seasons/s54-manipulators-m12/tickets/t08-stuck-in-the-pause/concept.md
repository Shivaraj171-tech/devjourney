**A pause looks like nothing**

While Rosa waits, nothing changes in the picture. Five moments in a row show the same view. Four of them go with "stay", the last with "lift".

A copy that decides one step at a time sees that view and finds "stay". Next moment, same view, same answer. For ever.

**Ten steps at a time**

Let the copy answer with the next ten steps. At the box that plan reads: stay five times, then lift. The time is inside the plan. This is called **action chunking**.

But the plan has to be carried out. Take the first step and ask again, and you are back to one step at a time.

```python
plan = ["stay", "stay", "lift"]
print([plan[0] for _ in range(4)], plan)
# ['stay', 'stay', 'stay', 'stay'] ['stay', 'stay', 'lift']
```

**What a plan costs**

There is a second gain. 100 steps in plans of ten are only ten decisions, so small errors have fewer chances to add up.

The price: during a plan the hand is blind. If someone moves the box, it finds out after the plan. In a study by Zhao and others (2023), success rose from about 1 % with single steps to about 44 % with plans of 100, and fell a little with even longer ones.
