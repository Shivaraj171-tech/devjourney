# Lab 42 · The elbow's circle, and a way under a pipe

Module 15 (a joint to spare) · 250 XP · browser twin: Module 15 of the web track (`s57-manipulators-m15`) ·
the last two tests drive the arm in MuJoCo

## Intuition

Lab 41 moved the elbow with speeds, a little at every step. That is good for wishes. But it can't plan. If a pipe hangs in the elbow's way, a push at the last moment
may come too late, or push to the wrong side.

So ask another question: hold the hand still. Where **can** the elbow be? The upper arm has a fixed length, so the elbow is on a ball around the shoulder. The forearm has a fixed length, so it is on a ball
around the wrist as well. Two balls meet in a **circle**. One angle ψ on that circle says everything about the spare joint.

With the hand's pose and ψ, all seven joints follow from formulas, without any iteration. And planning gets easy: draw a map of all ψ along the way, mark
what is blocked, and find a path through it.

## Key maths, step by step

**1. The wrist.** The last three axes meet in one point W. The last joints can't move it, only turn the hand about it:

    W = p − ARM7_HAND · (the hand's z axis)

**2. The circle.** Let S be the shoulder, L = |W − S| and a = (W − S)/L. The two balls with radii U (upper arm) and F (forearm) meet at

    along = (L² + U² − F²) / (2L)            centre = S + along · a            radius = √(U² − along²)

If L > U + F or L < |U − F| they don't meet: the wrist is out of reach. In the plane of the circle take two axes: **up** is the part of z that is perpendicular to a, made
length 1, and **side** = a × up.

**3. The elbow and its angle.**

    E = centre + radius (cos ψ · up + sin ψ · side)            ψ = atan2((E − centre)·side, (E − centre)·up)

ψ = 0 is the highest point. If the wrist is exactly above the shoulder, there is no "up". This is a weak spot of the angle and not of the arm.

**4. Aim.** This arm's rotation is Rz(q₁) Ry(q₂) Rz(q₃) Ry(q₄) Rz(q₅) Ry(q₆) Rz(q₇). It asks the same question again and again: which a and b turn z into a given
direction v?

    Rz(a) Ry(b) z = (cos a sin b, sin a sin b, cos b)            b = ± arccos(v_z)            a = atan2(± v_y, ± v_x)

There are two answers, one for each sign.

**5. All seven joints.** Three times aim:

1. The upper arm points along (E − S)/U. That gives q₁ and q₂. Let R₂ = Rz(q₁) Ry(q₂).
2. Seen from there, the forearm points along R₂ᵀ (W − E)/F. That gives q₃ and q₄. Let R₄ = R₂ Rz(q₃) Ry(q₄).
3. What is left is R₄ᵀ R. Its z axis gives q₅ and q₆, and the rest is a turn about z by q₇.

Three signs make 2 × 2 × 2 = 8 solutions for **each** ψ.

**6. A path.** For a row of poses, each with its ψ, take the same one of the eight every time. An angle may still jump from π to −π. `np.unwrap` takes that out.

**7. The map.** One row for each hand pose along the way, one column for each ψ. A cell is free if the joints are inside their limits and the arm has room.

**8. A way through the map.** Start at the ψ the arm has now. From row to row, ψ may change by a few columns, and it goes around: the last column is next to the first. Of all ways, take the
one with the smallest sum of squared steps, because it spreads the turning out. **Dynamic programming** finds it without trying them all:

    cost[row, c] = min over s of ( cost[row − 1, c − s] + s² )            only if the cell is free

Remember for each cell where the best way came from. At the end take the cheapest cell and walk back.

## What we measured

- `ik7` gave the hand back to 4·10⁻¹³ in 100 random poses, and one of the eight was always the pose we had started from.
- **Hand still, elbow swinging** by ± 60° in 6 s: the elbow travelled 42 cm from side to side. In MuJoCo the hand moved by 5.8 mm at most, because the servos follow a little late. The formula itself doesn't move
  it at all.

**Under the pipe.** The hand moves 54 cm sideways, and the arm starts with its elbow up. Map: 61 rows, 72 columns, made in about 1.5 s:

| | smallest gap to the pipe in MuJoCo | inside the limits |
|---|---|---|
| elbow stays up | −41 mm, right through it | no |
| planned, margin 20 mm | 21 mm | yes |

The plan drops the elbow by about 45° **before** the pipe is near.

**A trap that caught us.** Our first map had 48 columns and 41 rows, and ψ could change by 3 columns in a row. It found a way through a pipe that hung a little lower. With a finer map there was none. The first "way" had jumped
over the pipe between two rows. This is lab 29's thin post again. So keep the steps small, and check the finished path finely, as the last test does.

**Good to know.**

- If the arm stood with its elbow already down, it could keep one ψ all the way. The nine columns between −105° and −65° are free from start to end. Where you start matters.
- Real seven-joint arms often have small offsets at the elbow or wrist. Then the three axes don't quite meet, and these formulas need changes.
- Shimizu and others published this way to solve such arms, with limits, in 2008.

## Task

Implement `wrist_point`, `elbow_circle`, `elbow_point`, `elbow_angle`, `aim`, `ik7`, `joint_path`, `elbow_map`, `plan_elbow`.

    python -m labs.manipulators check lab42
    python -m labs.manipulators visual lab42   # the map, your way through it, and the arm
