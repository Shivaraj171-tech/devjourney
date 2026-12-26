# Lab 37 · From a depth picture to the things on a table

Module 13 (seeing in depth) · 220 XP · browser twin: Module 13 of the web track (`s55-manipulators-m13`) ·
the last two tests take their pictures in MuJoCo

## Intuition

A depth camera gives a distance for every pixel. The one in this lab has 180 × 240 pixels, so one look gives about 42 000 points, and none of
them says what it belongs to. Most lie on the table. Some lie on the parts. A few are missing.

You will turn the picture into points, thin them out, find the table, take it away, and sort the rest into things. Then you put
a box around each thing, which already tells a gripper where to go and how to turn.

The pictures come from MuJoCo: it sends one ray through each pixel and reports how far it gets. That needs no graphics card.
The table slopes by about 3 degrees, the depths tremble by 1.5 mm, and 2 % of the pixels give no answer.

## Key maths, step by step

**1. From pixel to point.** Lab 31's pinhole, backwards. For pixel (u, v) with depth z:

    x = (u − cx) z / fx            y = (v − cy) z / fy            z = z

u is the **column** and v the **row**, so `depth[v, u]`. A depth of 0 means "no answer", so it gives no point. Without this rule, all
missing pixels end up as one heap in the middle of the lens. The points are in the camera frame. Lab 05's `transform_points` with
the camera's pose brings them into the arm's frame.

**2. Thin out.** Near the camera the points are denser than far away. Lay a grid of cubes over them and keep one point per cube, the mean:

    cube = floor(coordinate / size)            on each axis

Rounding towards zero would make the cubes around 0 twice as wide. `np.unique` finds the cubes, and `np.add.at` adds up the points in each.

**3. The best plane through points.** A plane is all p with n · p = d and |n| = 1. The best one goes through the mean, and its
normal is the direction in which the points spread **least**: the last row of Vᵀ in the SVD of (points − mean). Turn n so that it points up. The height of a
point above the plane is n · p − d.

**4. RANSAC.** The best plane uses *all* points, also those of a crate on the table, and they pull it up. So let small samples vote
(Martin Fischler and Robert Bolles, 1981):

1. Take three random points and lay a plane through them. Skip them if they lie in a line.
2. Count the points within 5 mm of it.
3. Do that many times and keep the plane with the most.
4. Fit the best plane to **its** points only.

How often is enough? If a share w of all points is on the table, a triple lies on it with probability w³. All N triples miss with probability
(1 − w³)ᴺ. To be sure with probability s:

    N ≥ log(1 − s) / log(1 − w³)

With half the points on the table, 52 tries give 99.9 %.

**5. Heaps.** Take away everything lower than a few millimetres. Then start at any point, collect all points within `gap` of it, then all points
within `gap` of those, and so on until nothing new comes. That is one heap. Go on with the points that are left. Very small heaps are strays.

**6. A box around it.** Lay the heap flat on the plane, on two axes ex and ey (`flat_axes`). For each angle from 0 to 90 degrees turn the points
back by that angle and look at the smallest and largest value on both axes. Their rectangle has an area, and the angle with the smallest area wins.
The yaw is the angle of the long side. The height is the highest point.

## What we measured

**The table with a crate on it** (30 × 24 cm). Mean of five pictures, against the true plane:

| crate height | points on the table | best plane through all points | RANSAC, 60 tries |
|---|---|---|---|
| 10 cm | 83 % | 2.0° off | 0.003° |
| 20 cm | 77 % | 5.0° off | 0.003° |
| 30 cm | 69 % | 10.1° off | 0.005° |

**Three parts on the table**, one of them a bracket with a post on it, in six pictures:

- Each of the block and the bar was one heap, with its centre within 1.3 mm and its yaw within 1.2°.
- The box of the block came out up to 5 mm too large. The points tremble, and a box takes the outermost ones.
- Thinning, RANSAC and heaps took about 0.05 s together.
- In one of the six pictures the bracket fell into **two** heaps. Its post hid a piece of its own foot, and the hole was wider than the gap.

**Good to know.**

- The gap is a choice. Too small, and one thing falls apart. Too large, and two neighbours become one.
- RANSAC finds the plane with the *most* points. If a large crate fills the picture, that is its lid.
- A heap shows only the sides that faced the camera. The bracket's box is right, but it doesn't say which end has the post. Lab 38 does.

## Task

Implement `cloud`, `thin`, `best_plane`, `heights`, `tries_needed`, `find_table`, `heaps`, `box_around`. `flat_axes` is given.

    python -m labs.manipulators check lab37
    python -m labs.manipulators visual lab37   # the depth picture, and the boxes you found
