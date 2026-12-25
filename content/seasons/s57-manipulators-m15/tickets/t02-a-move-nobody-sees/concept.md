**The hand rests, the elbows walk**

Joint speeds that give the hand a speed of zero are called **self-motion**. They fill the **null space** of J: all speeds that J turns into nothing.

With one joint to spare it is a single direction. You may go along it forwards or backwards, quickly or slowly.

**At right angles to both rows**

J times s is zero when s is at right angles to the x row **and** to the y row. For two vectors with three numbers each, the cross product gives such a direction:

```text
(a, b, c) × (d, e, f) = (b·f - c·e,  c·d - a·f,  a·e - b·d)
```

Mind the middle one. It begins with c, not with a.

```python
a, b, c, d, e, f = 1, 2, 3, 4, 5, 6
s = (b*f - c*e, c*d - a*f, a*e - b*d)
print(s, a*s[0] + b*s[1] + c*s[2], d*s[0] + e*s[1] + f*s[2])
# (-3, 6, -3) 0 0
```

Two zeros are the proof. Run this check whenever you write a cross product.

**The direction changes**

As soon as the elbows have moved, J is another one, and so is the quiet direction. So take small steps and work it out again at each one.

Seven joints in space need the same idea with other tools, because a cross product only exists for this size. Libraries take the singular value decomposition.
