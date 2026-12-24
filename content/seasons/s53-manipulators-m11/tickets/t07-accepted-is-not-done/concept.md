**Three answers to one goal**

A message on a topic is fire and forget. A move takes seconds and can fail, so ROS uses an **action**. You send a goal and get three kinds of answers:

```text
accepted or rejected     at once: will it try?
feedback                 on the way: how far along?
result                   at the end: succeeded, or aborted
```

"Accepted" means that the controller has started. It says nothing about the end.

**A new goal replaces the old one**

The usual controller handles one goal at a time. When the next one arrives early, the first is aborted.

**So wait for the result**

```text
for each goal:
    send it              rejected?  stop and say so
    wait while it is active
    look at the result   not succeeded?  stop and say so
```

```python
status = iter(["active", "active", "succeeded"])
now, looks = next(status), 1
while now == "active":
    now, looks = next(status), looks + 1
print(now, looks)
# succeeded 3
```

**And don't go on after a failure**

If "down to the box" fails, "close the gripper" must not happen. Each step counts on the one before.

**In real ROS code**

The calls have other names, and they run beside your program. The three answers and their order are the same.
