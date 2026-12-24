For each dot build two pairs. For the columns a = x / z and b = u - CX, for the rows a = y / z and b = v - CY. Both belong to the same f.
---
Collect all pairs in one list. Then the best f is the sum of a · b divided by the sum of a · a.
---
For `error`, compute the pixel (CX + f x / z, CY + f y / z) of each dot. Square the distance to the measured pixel, average over the dots, and take the root.
