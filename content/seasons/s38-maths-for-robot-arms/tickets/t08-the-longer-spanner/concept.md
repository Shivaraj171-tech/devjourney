**A push far out turns more**

Push on a door near its hinge and it hardly moves. Push at the handle and it swings. The turning effect of a push is called **torque**. It grows with the distance from the hinge, and only the part of the push that is square to the arm counts.

**Two products, one minus sign**

With r the arrow from the bolt to the hand, and f the push:

```text
torque = rx fy - ry fx
```

This is the 2D **cross product**. Plus means anticlockwise, minus means clockwise.

```python
r, f = (0.3, 0.0), (0.0, 20.0)
print(r[0] * f[1] - r[1] * f[0])   # 6.0
```

A 0.3 m spanner and a 20 N push give 6 N m.

**The partner of the dot product**

The dot product is zero for arrows at right angles. The cross product is zero for arrows in one line. Pull straight along the spanner and the bolt doesn't turn.

**The order matters**

r × f and f × r have opposite signs. Test one case your hand can feel: arm to the right, push up, answer plus.
