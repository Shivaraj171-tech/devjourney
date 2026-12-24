**Impedance control: stiff here, soft there**

**Cleaning a window**

When you wipe a window, your hand is firm in one direction and gentle in another. Along the glass you go exactly where you want. Into the glass you only lean a little, and if the pane is a centimetre closer than you thought, your hand gives way and nothing breaks.

A robot in position mode is firm in all directions. If the glass is a centimetre closer, it goes for its position all the same, and pushes with whatever its motors have.

**Control how it gives way**

**Impedance control** doesn't fix the position, and it doesn't fix the force. It fixes the relation between the two: how much force for how much displacement. The gripper behaves like a spring and a damper, and we choose how stiff.

```text
F = K (p_goal - p) - D v          tau = Jᵀ F + g(q)
```

In free space the gripper goes to its goal. In contact it pushes with K times the distance that it can't cover. To press with 10 N on a surface, take a soft spring of 200 N/m and aim 5 cm behind the surface.

Being soft has a second use. If the surface is 3 mm off, the push changes by 0.6 N. A spring of 20 000 N/m would change by 60 N.

**Two stiffnesses, two directions**

K is a matrix, and with it each direction can have its own stiffness. In the surface's own axes it is simple: k_along on one axis, k_into on the other, zeros elsewhere.

But p and F are given in base axes. So: turn the error into the surface's axes (Rᵀ), apply the two stiffnesses, turn the force back (R).

```text
K = R · diag(k_along, k_into) · Rᵀ          R: columns = along the surface, out of the surface
```

For a tilted surface K gets off-diagonal entries. They say that an error along x causes a force that also has a z part, which is what a slope does.

**A 1 cm error on a 30° slope**

The lid falls away by 30°. The gripper is 1 cm above the lid, straight out from it, and has to feel only the soft spring:

```python
import math

a = math.radians(-30)
along, out = (math.cos(a), math.sin(a)), (-math.sin(a), math.cos(a))
k_along, k_into = 1500.0, 200.0

def spring(error, axes):
    x, z = 0.0, 0.0
    for axis, k in zip(axes, (k_along, k_into)):
        size = k * (error[0] * axis[0] + error[1] * axis[1])
        x, z = x + size * axis[0], z + size * axis[1]
    return x, z

error = (-0.01 * out[0], -0.01 * out[1])        # 1 cm back into the lid
for name, axes in (("table axes", ((1, 0), (0, 1))), ("lid axes", (along, out))):
    F = spring(error, axes)
    print(name, "into the lid", round(-F[0]*out[0] - F[1]*out[1], 2), "N, along it", round(F[0]*along[0] + F[1]*along[1], 2) + 0.0, "N")
# Output:
# table axes into the lid 5.25 N, along it -5.63 N
# lid axes into the lid 2.0 N, along it 0.0 N
```

With the table's axes, a harmless 1 cm error gives 5 N into the lid and a sideways shove of 5.6 N. That shove is what moves the label.

**When it touches**

In contact two springs sit in a row, ours and the surface's. With ours at 200 N/m and the lid at 8000, 5 cm of aim gives 200 · 0.05 · 8000 / 8200 = 9.8 N. The softer spring decides.

The damper matters more now than in free space. A gripper that hits a hard surface bounces, comes back and bounces again if nothing takes the energy out. Come in slowly, and damp well. Very stiff surfaces and a stiff arm together are the hard case, and there a real loop, with its delays, can start to rattle.

If the force itself has to be exact, one more step helps: measure it with a sensor and correct. That is force control, and it often runs along the surface's normal while impedance or position control takes care of the rest.

**Push it in the surface's own directions**

An AI that writes stiffness code will usually test it on a level surface, where the rotation is the identity. So tilt it. Move the goal 1 cm along the surface's normal, and the force must point along the normal, with nothing sideways. Then 1 cm along the surface, and there must be nothing along the normal. Those two lines catch a missing R, a swapped R and Rᵀ, and swapped stiffnesses.
