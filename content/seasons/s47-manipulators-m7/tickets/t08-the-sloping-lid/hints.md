The function `stiffness` is given the angle of the surface. What does it do with it?
---
The two numbers belong to the lid's own directions. So take an error in base axes, turn it into the lid's axes, multiply by the two stiffnesses there, and turn the force back. As matrices that is R K Rᵀ.
---
`surface_axes(angle)` gives you R, with the lid's directions in its columns. Multiply R by the diagonal matrix, and the result by the transpose of R. `matmul` and `transpose` are imported.
