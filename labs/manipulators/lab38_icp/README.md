# Lab 38 · How does the part lie?

Module 13 (seeing in depth) · 250 XP · browser twin: Module 13 of the web track (`s55-manipulators-m13`) ·
the last two tests take their pictures in MuJoCo

## Intuition

Lab 37 found a heap of points and put a box around it. To take the bracket at its post, the arm must know more: where the post is, in all
three dimensions. We have a drawing of the bracket. So move and turn the drawing until it lies on the points.

If somebody told us which seen point belongs to which point of the drawing, this would be one formula. Nobody does. So guess: each seen point belongs
to the point of the drawing that is nearest now. Move the drawing, guess again, move again. This is **ICP**, iterative closest point (Paul Besl
and Neil McKay, 1992; Yang Chen and Gérard Medioni had a close relative of it at the same time).

In the web track you did it in a plane. Here it's in space, with a faster way to move, and on pictures with only the visible side of the part.

## Key maths, step by step

**1. When the pairs are known.** Find R and t that make Σ |R pᵢ + t − qᵢ|² smallest. Take off both means, p̄ and q̄, and build

    H = Σ (pᵢ − p̄)(qᵢ − q̄)ᵀ            H = U S Vᵀ            R = V D Uᵀ            t = q̄ − R p̄

with D = diag(1, 1, det(V Uᵀ)). Without D the best "rotation" can be a mirror image, above all when the points are nearly flat. A part can't be mirrored.

**2. Partners.** For every seen point the nearest point of the drawing. With |a − b|² = |a|² + |b|² − 2 a·b, numpy finds all of them at once.

Go **from the seen points to the drawing**. The other way round, the hidden back of the part would look for partners that no camera has seen.

**3. Let it slide.** The nearest point on a flat face is a bad partner: it holds on to the seen point, although the face could still slide past.
So only count the distance from the **face**. With the normal n at the partner q, and a small turn w and shift v:

    n · (p + w × p + v − q) = 0            →            [(p × n)ᵀ  nᵀ] (w, v) = n · (q − p)

One row for each point, six unknowns, least squares, and then the motion exp([V]) of lab 07. (w, v) is a twist in our usual order.

A normal comes from the drawing itself: take the 9 nearest points of a point, and the direction in which they spread least (lab 37's plane,
many times). Whether it points in or out doesn't matter here.

**4. Settle.** Work in the drawing's frame, where its points and normals stay put. With `back` = T⁻¹, repeat:

1. Bring the seen points into the drawing's frame: P = back · seen.
2. Partners in the drawing.
3. One motion, by step 1 ("point") or step 3 ("plane"), and back ← motion · back.

At the end T = back⁻¹.

**5. Many guesses, and a no.** ICP only walks downhill. From a wrong start it comes to rest in a wrong pose. So start from 8 poses all around the table's
normal, upright and with their middles above each other, let each settle, and keep the one with the smallest **miss**:

    miss = √(mean of the squared distances from the seen points to the drawing)

If even the best one misses by more than 3 mm, this isn't the part. Then return None. An arm that says "I don't know" is worth more than one
that always has an answer.

## What we measured

The bracket in 40 pictures, turned any way, with 1.5 mm of noise:

| | right pose (within 5 mm and 5°) |
|---|---|
| one guess | 18 of 40 |
| eight guesses | 40 of 40 |

The middle error of those 40 was about 0.35 mm and 0.5°. The worst was 3.7 mm and 4.4°. That was one of three pictures in which the
bracket's post hid part of its foot, and lab 37 gave only half of it.

**Point or plane.** From a pose 15° and 6 mm off, middle value of 20 pictures:

| rounds | 2 | 5 | 10 | 25 | 60 |
|---|---|---|---|---|---|
| point | 9.6° | 5.6° | 2.7° | 1.4° | 1.4° |
| plane | 2.6° | 0.6° | 0.6° | 0.6° | 0.6° |

**The miss.** The right drawing misses by about 2 mm, never 0: the depths tremble, and the points of the drawing are 4 mm apart. On whole heaps, the wrong drawings
missed by 4 mm or more. On half a bracket, the drawing of a *block* fitted just as well as the bracket. With few points, don't trust
the no or the yes.

**Good to know.**

- A block looks the same after half a turn, so half of its answers are "wrong" by 180°. For the gripper both are right.
- Here the table told us which way is up. For parts in a bin you need guesses in every direction. Then people use features or a network for
  the first guess, and ICP for the last millimetres.
- Open3D and PCL have all of this ready to use, with a search tree that finds partners much faster.

## Task

Implement `rigid_fit`, `nearest`, `normals`, `slide_step`, `settle`, `miss`, `guesses`, `find_part`.

    python -m labs.manipulators check lab38
    python -m labs.manipulators visual lab38   # the drawing before and after, and point against plane
