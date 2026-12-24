**Force closure: an answer to every push**

**Ropes on a tent pole**

A tent pole stands because ropes pull on it from several sides. With ropes on one side only, it falls to that side as soon as the wind turns. It doesn't matter how strong the ropes are, or how many. A rope can only pull, so for every direction the wind may come from, there has to be one on the other side.

Fingers are the same with pushing. For each push from outside, some finger has to be able to push back.

**Positive amounts only**

Take the edges of each friction cone. For a flat grasp every contact has two. Each edge, with one newton of push, gives a wrench: a moment and two force entries. Any force inside the cone is a mix of the two edges with **positive** amounts.

So everything the grasp can do is a sum of these wrenches with positive amounts. If that covers all wrenches there are, the grasp has **force closure**. Whatever pulls or twists the object, there are finger forces that cancel it, as long as the fingers press hard enough.

Rank asks a different question: can you reach everything with positive **and** negative amounts? Force closure needs full rank, and it needs more than that.

**One plane is enough to fail**

When does it fail? When there is a plane through the origin with all wrenches on one side of it. Then nothing you add up ever gets to the other side. And if there is no such plane, everything can be reached.

There are infinitely many planes, but you don't have to try them all. If a separating plane exists, you can turn it until it touches two of the wrenches, and it still separates. So it's enough to try the planes through each pair: take the cross product u of two wrenches, and look at the sign of u · w for all the others. All of one sign: that's your plane.

**Rank says yes, a plane says no**

Three fingers on the lid of a box, mu = 0.4, and two fingers on its sides. For both: the entries of the wrenches in the lifting direction:

```python
mu = 0.4
def edges(p, n):
    t = (-n[1], n[0])
    for s in (1, -1):
        f = (n[0] + s * mu * t[0], n[1] + s * mu * t[1])
        yield round((p[0] * f[1] - p[1] * f[0]) / 0.04, 2), round(f[0], 2), round(f[1], 2)

lid = [w for x in (-0.03, 0.0, 0.03) for w in edges((x, 0.04), (0.0, -1.0))]
sides = [w for p, n in (((-0.04, 0.0), (1.0, 0.0)), ((0.04, 0.0), (-1.0, 0.0))) for w in edges(p, n)]
print("lid,   upward parts:", [w[2] for w in lid])
print("sides, upward parts:", [w[2] for w in sides])
print("sides, all wrenches:", sides)
# Output:
# lid,   upward parts: [-1.0, -1.0, -1.0, -1.0, -1.0, -1.0]
# sides, upward parts: [0.4, -0.4, -0.4, 0.4]
# sides, all wrenches: [(-0.4, 1.0, 0.4), (0.4, 1.0, -0.4), (-0.4, -1.0, -0.4), (0.4, -1.0, 0.4)]
```

On the lid all six say -1: every one of them presses down. The plane "no force up or down" has them all on one side. With the fingers on the sides, friction gives two that point up and two that point down.

**Flat world, real world**

Everything here happens in a plane, and in the plane two opposite fingers with friction do have closure. In space they don't. A box between two fingertips can still swing about the line between them, since a force through that line has no lever arm about it. The answer there is a third finger, or a soft pad: a pad touches over an area and can resist a twist as well.

For the full six-dimensional question the idea is the same, with more wrenches and more planes, and one usually lets a library find the convex hull.

And closure isn't everything. A hand that carries a tray from below has no closure, and the tray is fine as long as nobody pushes it from beneath.

**Try to break it from all sides**

A closure test is easy to get nearly right, and an AI's version often handles exactly the examples that it was shown. So check it against brute force. Go through a few thousand directions of trouble, and for each one look for the wrench that answers it best. If the worst direction has no answer at all, there is no closure. It's slow and rough, and it has no clever idea in it that could be wrong.
