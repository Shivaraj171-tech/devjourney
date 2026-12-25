Look at the tests of the tickets before this one. They drive a circle in a loop, and you need the same loop here.
---
In each step: the wish, then the hand's wanted speed at time k · dt, then `with_wish`, then `turned`.
---
The wish is `pull` times home minus the angle, joint by joint, or three zeros without a home. `speed_for` needs the plan, the time and where the hand is now. Append each new pose to `way`.
