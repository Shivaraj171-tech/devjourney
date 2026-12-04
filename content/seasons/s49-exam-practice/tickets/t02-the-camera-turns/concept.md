**Current axis or fixed axis?**

An extra rotation R can be applied to a frame T in two ways, and they give different answers:

```text
T R    rotate about the frame's OWN (current) axis   -> post-multiply
R T    rotate about the BASE's (fixed) axis          -> pre-multiply
```

"Rotate the camera about z3" names the camera's own axis, so T₀₃' = T₀₃ Rot(z, θ). "Rotate the box about the room's vertical" names a fixed axis, so the rotation goes on the left.

A pure rotation [[R, 0], [0, 1]] on the right never moves the frame's origin: it only spins the axes in place.
