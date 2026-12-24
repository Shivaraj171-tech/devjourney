Two symptoms, one function. What does `linear` return for s when t is bigger than T? And how fast does s climb when it has to go from 0 to 1 in 2 seconds?
---
s must stay between 0 and 1: before the move the arm waits at the start, after it the arm waits at the goal, and in both cases nothing moves (ds/dt = 0). During the move s = t / T, so differentiate that with respect to t, not with respect to s.
---
In `linear`, deal with "before" and "after" first, each with a rate of zero. In between, the rate is one over the duration. `move` is fine as it is.
