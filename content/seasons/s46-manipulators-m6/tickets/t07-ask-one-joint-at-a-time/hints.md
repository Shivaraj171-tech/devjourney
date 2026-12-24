You ask for the torque at rest, with one joint accelerating at 1 rad/s². What does the arm on the test bench feel besides that acceleration?
---
Newton-Euler returns M qddot + C qdot + g. The speeds are zero, so C drops out. Gravity is still switched on, so every column of the result is a column of M plus the whole vector g(q).
---
`newton_euler` has a last argument g with the default 9.81. In `mass_matrix`, pass zero for it. `gravity` and `bias` need gravity, so leave those alone.
