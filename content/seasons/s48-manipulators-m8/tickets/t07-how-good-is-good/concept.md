**Epsilon: the size of the worst knock**

**The shortest rope decides**

Two tents, both with ropes on all sides. Both stand. But one has a thick rope to the north and a piece of string to the south. When the wind comes from the wrong side, the string decides, and the thick rope doesn't help at all.

To grade a tent, or a grasp, ask for its weakest side.

**What one newton can do**

Give all fingers together one newton of push to share. Put all of it on one edge of one cone, and you get one of the primitive wrenches. Share it out, and you get a mix. All mixes together fill the **convex hull** of the primitive wrenches: the body you get by stretching a cloth tightly around the points.

If the origin is strictly inside, the grasp has closure. The distance from the origin to the nearest face of the body is called **epsilon**. Every knock smaller than epsilon can be answered with one newton of push, from whatever side it comes. With ten newtons, ten times as much.

This measure is often named after Ferrari and Canny, who described it in a paper from 1992.

**Metres, millimetres, newtons**

A flat wrench has a moment in N m and two forces in N. A distance squares them and adds them up. But 1 N m plus 1 N isn't anything. Write the carton in millimetres, and the moment number gets a thousand times larger while the forces stay the same. The nearest face changes, and with it the score.

The way out: divide the moment by a length L, and it becomes a force. Take a length that belongs to the object, such as half its height. Then the score doesn't depend on the units any more.

It does depend on L. That isn't a flaw you can calculate away. L says how much a twist counts compared with a push, and that is your decision.

**One grasp, two notebooks**

The primitive wrenches of one finger on the carton, 5 cm above the middle, written down in metres and in millimetres. How long is each arrow, from the origin?

```python
import math

mu = 0.5
def arrows(scale, L=None):
    p, out = (-0.03 * scale, 0.05 * scale), []
    for s in (1, -1):
        f = (1.0, s * mu)
        m = p[0] * f[1] - p[1] * f[0]
        out.append(round(math.hypot(m / L if L else m, *f), 3))
    return out

print("moment as it is: metres", arrows(1), "millimetres", arrows(1000))
print("moment / L:      metres", arrows(1, 0.09), "millimetres", arrows(1000, 90))
# Output:
# moment as it is: metres [1.12, 1.119] millimetres [65.01, 35.018]
# moment / L:      metres [1.331, 1.184] millimetres [1.331, 1.184]
```

In metres the moment hardly shows, so a grasp seems to be weak against twists, whatever you do. In millimetres there is almost nothing else.

**What the number is good for**

In the chart epsilon goes from 0.16, with both fingers in the middle, to 0.50, with the fingers 8 cm off it. Spreading them gives the hand a longer lever against twists.

Use epsilon to rank grasps on one object. Don't read it as a promise. It assumes that trouble comes from all sides with equal strength, while for a carried box the load mostly points down. It knows nothing about soft pads, about errors in the camera's position, or about how the hand gets there. Planners usually combine it with other scores, or they shake each grasp a little in simulation and count how often it survives.

**Change the units and see**

This test works on far more than grasps. Give the function the same object in other units, with every length multiplied by 1000, and compare. A score that changes had apples and oranges in it. It takes one line, needs no reference value, and it finds a whole family of mistakes in code from an AI, since numbers don't carry their units with them.
