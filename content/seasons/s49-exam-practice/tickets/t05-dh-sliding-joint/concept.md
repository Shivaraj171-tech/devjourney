**DH tables when a joint slides**

The DH recipe doesn't change for a prismatic joint, only which number moves:

```text
revolute joint i:   θᵢ is the variable (plus a constant offset if needed)
prismatic joint i:  dᵢ is the variable, θᵢ is a constant
```

And the axis rule is the same: zᵢ₋₁ is joint i's axis, which for a slider is the direction it slides. On a planar arm that direction lies in the plane, so z flips between "out of the page" and "in the page" and the table gets ±90° twists.

Offsets in θ appear whenever the standard choice of x (x = z_prev × z) doesn't line up with where the joint angle is measured from. Check the table by setting every q to a simple value and seeing if the arm ends up where it should.
