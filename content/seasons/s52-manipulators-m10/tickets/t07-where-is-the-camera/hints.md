Take look 1 and look 2 only. Write R1 and R2 as rows of cos and sin, and subtract them entry by entry. That is the matrix M for `solve`.
---
The right side is (h2 + R2 p2) - (h1 + R1 p1). `turn(p, wrist)` from the last ticket gives R p.
---
With c = cos w1 - cos w2 and s = sin w1 - sin w2, M is [[c, -s], [s, c]]. Do this for the first look with every other look, and average the offsets.
