Walk over all rows and all columns with two loops. Collect the pixels that are brighter than `limit`.
---
Keep three numbers: how many bright pixels there are, the sum of their columns and the sum of their rows. `enumerate` gives you the index and the value together.
---
Return None when the count is 0. Otherwise return the column sum divided by the count, then the row sum divided by the count. That order is (u, v).
