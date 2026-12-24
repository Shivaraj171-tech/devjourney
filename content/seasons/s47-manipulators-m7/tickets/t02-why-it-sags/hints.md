There are two mistakes here. The first one you can see without any maths: which way does gravity pull, and on which side of the goal does the prediction land?
---
At rest, kp (q_goal - q) = g(q). Solve for the q on the left. Then look at the q inside g: it is the pose at rest, which you don't know yet. The code puts the goal in there.
---
Gravity's share gets taken off the goal. And one pass is only a first guess: feed each result back into `gravity_torques` and repeat, `rounds` times, starting from the goal.
