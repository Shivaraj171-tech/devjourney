The error is largest when the plan speeds up and when it brakes, and small in the middle, where the plan's speed is highest. Which part of the plan has that shape?
---
Suppose the arm is exactly on its plan. Then the correction is zero, and the code asks for zero acceleration. What acceleration does the plan have at that moment?
---
`at(t)` hands back three things, and `qddot_plan` is never used. Add it to the correction, joint by joint, and give that sum to `torques`.
