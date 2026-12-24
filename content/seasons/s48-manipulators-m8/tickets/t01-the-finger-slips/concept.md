**The friction cone: what one finger can do**

**A book under one fingertip**

Put a fingertip on a book lying on the table and drag it. Press lightly and your finger slides over the cover. Press harder and the book comes along. Now try to lift the book with the same fingertip on the cover. However hard you press, it won't come up.

Those are the two facts this whole module is built on. A finger can only push. And how far it can drag depends on how hard it pushes.

**Push and drag**

Call n the unit normal of the surface, pointing **into** the object. Any force f that the finger puts on the object has two parts:

```text
fn = f · n              the push, a number
ft = f - fn n           the drag, a vector along the surface
```

**Coulomb's law of friction** says when the finger sticks:

```text
fn >= 0        and        |ft| <= mu fn
```

mu, the coefficient of friction, belongs to the pair of materials. It has no unit. Rubber on cardboard is grippy, steel on oily steel isn't. Measure it for your own pads and boxes, since tables of friction values scatter a lot.

**All of them together make a cone**

Fix the push at 10 N with mu = 0.6. The allowed drags fill a circle of radius 6 N. Push with 20 N and the circle has a radius of 12. Stack the circles, and you get a round cone with its tip at the contact, opening around n. This is the **friction cone**.

Its half-angle is atan(mu), about 31° here. So there is a second way to say the same law: a force holds if it leans less than atan(mu) away from the normal. How big it is doesn't matter, only which way it points.

|ft| is the length of a vector. Checking its entries one by one replaces the circle with a square, and the corners of the square are outside the circle.

**A circle and a square**

The same push of 10 N and mu = 0.6. Four forces, checked with the length of the drag, and entry by entry:

```python
import math

mu, push = 0.6, 10.0
for drag in ((5.9, 0.0), (4.2, 4.2), (5.0, 5.0), (5.9, 5.9)):
    length = math.hypot(*drag)
    round_rule = length <= mu * push
    square_rule = all(abs(x) <= mu * push for x in drag)
    print(drag, "length", round(length, 2), "| cone:", round_rule, "| entry by entry:", square_rule)
# Output:
# (5.9, 0.0) length 5.9 | cone: True | entry by entry: True
# (4.2, 4.2) length 5.94 | cone: True | entry by entry: True
# (5.0, 5.0) length 7.07 | cone: False | entry by entry: True
# (5.9, 5.9) length 8.34 | cone: False | entry by entry: True
```

Along an axis the two agree. On the diagonal the square lets through up to 6 · 1.41 = 8.5 N.

**What the law leaves out**

Coulomb's law is a good first model and a rough one. A finger that already slides usually drags with less than one that sticks, so once it slips, it keeps slipping. Soft rubber pads don't follow the straight line exactly. Dust, water and wear change mu from one day to the next.

So a planner doesn't use the mu of a good day. It takes a cautious value, and it keeps the force well inside the cone.

**Try the pull and the diagonal**

Friction code written by an AI tends to be right for a push with a drag along one axis, since that is the picture in most books. Two forces sort it out. One that points away from the object has to be refused, at any strength. And a drag on the diagonal must have the same limit as a drag along x. Then tilt the surface, so that the normal isn't an axis at all.
