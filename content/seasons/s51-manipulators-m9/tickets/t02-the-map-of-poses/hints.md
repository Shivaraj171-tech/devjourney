The function already walks over all rows and columns. For each square, which two angles does it stand for?
---
`angles_of(row, col)` gives you the pose of a square, and `hits` from the last ticket answers yes or no. The map wants 1 or 0.
---
Inside the inner loop, append 1 when `hits` says yes for that pose and those posts, and 0 otherwise.
