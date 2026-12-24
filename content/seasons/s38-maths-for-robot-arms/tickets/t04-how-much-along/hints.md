All the checks with arrows of length 1 pass. Work out the dot product of (0.5, 0) and (0.4, 0) by hand. What cosine would you expect for two arrows in one line?
---
The dot product is |a| |b| cos θ, so it isn't a cosine yet. `length` is already in the file.
---
In `angle_between`, divide `dot(a, b)` by the product of the two lengths before it goes into the line with `acos`.
