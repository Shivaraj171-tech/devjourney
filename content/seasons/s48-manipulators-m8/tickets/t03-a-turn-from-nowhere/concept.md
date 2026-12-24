**Wrenches: a force and the turn that comes with it**

**Where you push a book matters**

Lay a book on the table and push it with one finger, right in the middle of its edge. It slides. Push at the corner with the same force and it slides and turns. The force is the same. What changed is where it acts.

To know what a force does to a loose object you need both: how hard it pushes, and how much it turns.

**Six numbers**

Put the two together, and you get a **wrench**. A force f at the point p, seen from a reference point c:

```text
w = [ (p - c) x f ,  f ]            three numbers for the turn, three for the push
```

Moment first, then force. That is the same order as our twists, which have the angular velocity first. The units differ: N m and N.

For the reference point the object's centre of mass is a good choice. The weight acts there, so its moment is zero, and a free object turns about that point.

**Adding up**

Wrenches on one object can be added, number by number, as long as they are all taken **about the same point**. The object stays at rest when everything adds up to zero:

```text
w_finger1 + w_finger2 + ... + w_weight = 0
```

Mixing the reference points is the usual way to get this wrong. Here is what happens. The finger forces add up to m g upwards. Take their moments about the robot's base, and the sum has an extra piece, x · m g, for a box at the distance x. The weight would have the same piece with the other sign. Leave that out because "the weight has no moment", and x · m g is left over.

**Two reference points, one mistake**

The same pinch at three distances. All moments about the box, all about the base, and a mix of the two:

```python
def moment_y(p, f, c):
    return (p[1] - c[1]) * f[0] - (p[0] - c[0]) * f[1]      # in the x-z plane: z fx - x fz

weight = 0.4 * 9.81
for x in (0.0, 0.4, 0.8):
    box, base = (x, 0.25), (0.0, 0.0)
    fingers = [((x - 0.04, 0.25), (12.0, weight / 2)), ((x + 0.04, 0.25), (-12.0, weight / 2))]
    about_box = sum(moment_y(p, f, box) for p, f in fingers)
    about_base = sum(moment_y(p, f, base) for p, f in fingers)
    weight_about_base = moment_y(box, (0.0, -weight), base)
    print(x, "| box:", round(about_box, 2) + 0.0, "| base:", round(about_base + weight_about_base, 2) + 0.0, "| mixed:", round(about_base, 2) + 0.0)
# Output:
# 0.0 | box: 0.0 | base: 0.0 | mixed: 0.0
# 0.4 | box: 0.0 | base: 0.0 | mixed: -1.57
# 0.8 | box: 0.0 | base: 0.0 | mixed: -3.14
```

About the box: balanced. About the base, with the weight's moment counted there too: balanced as well. Only the mix is wrong.

**When one finger sits higher**

Two fingers press with 12 N each, and one of them sits 2 cm higher. The pushes still cancel, so the box doesn't move sideways. But they no longer lie on one line, and together they turn the box with 12 · 0.02 = 0.24 N m.

Two equal and opposite forces with a gap between them are called a **couple**. A couple has a special property: its moment is the same about every point. That is why the chart shows a flat line for this grasp, wherever the box is.

On a real box the drags would change a little to stop the turn, if friction allows. How to share the forces is the next ticket.

**Move the whole scene**

Here is a test that catches most mistakes with reference points, in this and in any other code an AI writes for you. Move everything by the same amount: the object, the contacts, the centre of mass. Nothing about the grasp has changed, so the answer must not change either. An answer that depends on where the robot's base happens to be isn't about the grasp.
