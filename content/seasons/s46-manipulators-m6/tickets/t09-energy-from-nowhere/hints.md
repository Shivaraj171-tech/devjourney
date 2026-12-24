Two numbers in the log say how the error depends on the step size. The energy climbs 3.97 J at 5 ms and 0.48 J at 1 ms. Would a mistake in the physics get smaller with a smaller step?
---
Both new values are computed from the old state. On a swing that means the arm moves along with a speed that is one tick out of date, always a little too far out. Compute the new speed first, and move the joints with it (the lesson calls this semi-implicit Euler).
---
In `step`, swap the two lines so the speeds are updated first. Then let the position line use the new speeds in place of the old ones. Nothing else has to change.
