Take one function at a time. Read the docstring, then ask what each `key=` or argument actually hands over. For `busiest_joint`, what is `joint[1]` for the shoulder? Which joint should win, given yesterday's numbers?
---
There is one problem in each of three functions. `max` with a key compares whatever the key gives back, and here that is a whole list. `sorted` puts the smallest key first unless told otherwise. And `each_joint` needs a function it can call later, on each log: look at what `shift_summary` gives it.
---
Flag line 10 (the key compares the angle lists, not the travel), line 17 (smallest errors first, so `[:n]` keeps the best ticks) and line 27 (`travel()` is called with no log instead of being passed). Then submit.
