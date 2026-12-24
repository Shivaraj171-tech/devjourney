Five looks at a move of 120° are 30° apart. How far does the hand travel in 30°?
---
The number of steps should grow with the travel. The lesson has the formula, and `MAX_TRAVEL` is at the top of the file.
---
Replace the fixed `steps` by the travel (0.9 times the change of q1 plus 0.4 times the change of q2, both without sign) divided by `MAX_TRAVEL`, rounded up, and at least 1.
