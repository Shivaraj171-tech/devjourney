**From:** Sofia (Shift Lead)
**Bounty:** BUG-507

The staffing screen says Grabby's busiest hour yesterday was **60**. There is no hour 60.
It should be 18 (95 picks between 6 and 7 p.m.). The answer comes from `busiest_hour` in `rush.py`, which gets a list of `(hour, picks)` pairs.
