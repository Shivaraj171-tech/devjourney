2.4 rad in 1.2 s is 2 rad/s on average. Is the average the number the drive cares about? And check the units of the second line: is a distance divided by an acceleration a time?
---
The peak speed is c_v times D / T, and the peak acceleration is c_a times D / T². Set each peak equal to its limit and solve for T. T appears squared in one of them.
---
The speed bound needs the peak factor c_v, which is already unpacked above it. The acceleration bound needs a square root around what is there now (`math` is imported). Taking the larger of the two is already right.
