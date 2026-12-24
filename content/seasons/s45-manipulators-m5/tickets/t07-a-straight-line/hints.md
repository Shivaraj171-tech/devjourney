Take two rotation matrices a quarter turn apart and average them entry by entry. How long are the columns of the result? What must be true of the columns of any rotation?
---
You can't average orientations entry by entry. Find the one turn that takes R0 to R1 (it is R0ᵀ R1, seen from the starting frame), read off its axis and angle, and do only the fraction s of that angle.
---
`to_axis_angle` and `rodrigues` from Module 1 are imported, and so are `matmul` and `transpose`. Get the axis and angle of R0ᵀ R1, build the rotation about the same axis by s times the angle, and multiply it onto R0 from the right.
