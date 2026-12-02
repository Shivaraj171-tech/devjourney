**From:** Rosa (Robotics Engineer)
**Ticket:** BUG-502: Grabby waits too long to regrip

2 a.m.: cell 2 froze. Byte's first `retry_waits` had a `while` loop that never ended, so Grabby waited forever for a grip that never came.
3 a.m.: Byte's hotfix. It stops. Byte called it "fixed and verified".
This morning a box hung on the cup for 30 seconds of retries when the limit is 15, and the first retry came after 2 seconds instead of 1.
Fix `retry_waits` in `grabby/regrip.py` so the waits match the docstring exactly. Check where the loop starts, what changes each time round, and when it stops.
