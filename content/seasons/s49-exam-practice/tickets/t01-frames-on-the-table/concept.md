**Building a transform from a description**

Every homogeneous transform T₀ᵢ has the same shape:

```text
       [ x_i  y_i  z_i  o_i ]
T₀ᵢ =  [  |    |    |    |  ]
       [ 0    0    0    1   ]
```

The first three columns are the axes of frame i, written in frame 0. The last column is where frame i's origin is, in frame 0. So reading a figure or a sentence like "x1 points to the right" gives you a column directly: right is -y0, so x1 = (0, -1, 0).

Two checks catch most mistakes. First, each rotation must be right-handed: z = x × y. Second, a chain must close: T₀₃ T₃₂ must equal T₀₂.

To see one frame from another, invert: T₃₂ = T₀₃⁻¹ T₀₂, with T⁻¹ = [[Rᵀ, -Rᵀ o], [0, 1]].
