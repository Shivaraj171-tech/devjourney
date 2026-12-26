**Module 13 on one page: from distances to a pose**

**A clean cloud**

```text
place         x = (u - cx) · z / f, y = (v - cy) · z / f, and leave out z = 0
scanner       depth = distance / length of the beam for depth 1
thin          one point per cell, cell = floor(coordinate / size)
strays        keep a point only if enough others are near it
```

**What stands on the table**

```text
RANSAC        three random points, a plane, count the close points, keep the most votes
heaps         a chain of steps, each at most the gap
```

**Where the part lies**

```text
fit           take off the middles, angle = atan2(across, along), shift last
ICP           nearest partners, fit, new partners, until it rests
starts        several guesses, smallest gap, and a limit for "not this part"
```

**What broke, ticket by ticket**

A missing answer taken for zero. A beam taken for depth. A cell twice as wide. A box that pulled the table up. A screw thrown away for being far out. A long box in pieces. A turn about the wrong point. Pairs chosen once and for all. One guess where eight were needed.

**What a cloud can't tell you**

It holds only what faced the camera. Glass and polished metal leave holes, and hidden sides are missing. Where there are no points, there may still be something.

**Where people go from here**

Open3D and PCL are free libraries with these steps ready to use, on clouds with millions of points. Networks can now give a good first guess of the pose. ICP often still does the last millimetres. On your own computer, labs 37 and 38 do these steps on clouds of about 40,000 points.
