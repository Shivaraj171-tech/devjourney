The equation for the shoulder has qddot2 in it, and the one for the elbow has qddot1. What does dividing by M[i][i] assume about the other entries of M?
---
M qddot = tau - bias is a set of n equations with n unknowns. They have to be solved together. Module 3 left you a function that does exactly that for a matrix and a right-hand side.
---
`solve` is already imported. Hand it the mass matrix and the leftover torques, and return what comes back. The line that computes `left` is fine.
