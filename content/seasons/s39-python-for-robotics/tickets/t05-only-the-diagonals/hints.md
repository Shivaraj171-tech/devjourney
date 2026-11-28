Two separate faults. Look at the Lab viewer first: box #57 is on the x axis and the arm points up the y axis. Only the diagonal comes out right. What is the same about x and y on the line at 45°? Then read the failing `at_target` check: the gripper is a tiny fraction of a millimetre off, and the answer is still False.
---
`math.atan2` takes the y value first and the x value second: `atan2(y, x)`, the same order as the y / x it replaces. Swap them and every angle is reflected across the 45° line, which is why the diagonal looked fine. Separately, `==` on floats asks for an exact match, and `math.cos(math.radians(90))` is 6e-17, not 0.
---
In `heading`, put the arguments to `atan2` in the order it expects. In `at_target`, replace each exact comparison with "the size of the difference is at most 1 mm": `abs(...)` of the gap, compared with 0.001, on x and on y.
