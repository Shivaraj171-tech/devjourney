# Lab 29 · Collision checks that miss nothing

Module 9 (moving around obstacles) · 200 XP · browser twin: Module 9 of the web track (`s51-manipulators-m9`) ·
one test compares with MuJoCo if `mujoco` is installed

## Intuition

A planner asks one question thousands of times: *does the arm touch anything in this pose?* So the
check must be fast. The usual trick is to wrap each link in a simple shape. We use a **capsule**: a
line segment with a thickness, like a sausage. The distance between two capsules is the distance
between two segments, minus the two radii.

The harder question is about a **move**. The common answer is to check poses along the way, for
example every 0.5 rad. But a thin post fits between two checks, and the arm goes through it while the
program says "free". In this lab you build that check, watch it miss a post, and then build one
that can't miss.

## Key maths, step by step

**1. Closest points of two segments.** Write the points as p₁ + s d₁ and p₂ + t d₂ with s and t from
0 to 1. With r = p₁ − p₂, a = d₁·d₁, b = d₁·d₂, c = d₁·r, e = d₂·d₂, f = d₂·r, the squared distance is
smallest where both derivatives are zero:

    a s − b t = −c            b s − e t = −f            →   s = (b f − c e) / (a e − b²)

The segments end, so clamp:

- s = clip(s, 0, 1), then t = (b s + f) / e, the best t for that s.
- If t < 0: use t = 0 and s = clip(−c / a, 0, 1). If t > 1: use t = 1 and s = clip((b − c) / a, 0, 1).
- Parallel segments make a e − b² zero. Any s works then, so take s = 0 and go on.
- A segment of length 0 is a point. Then only the other parameter is left: t = clip(f / e, 0, 1) or
  s = clip(−c / a, 0, 1).

**2. Capsules.** A capsule is (a, b, r). The gap between two of them is

    gap = |c₁ − c₂| − r₁ − r₂

A negative gap means they overlap. A sphere is a capsule with a = b.

**3. The arm.** Link i is the capsule between the origins of DH frames i−1 and i (lab 06). The
**clearance** of a pose is the smallest gap over

- every link and every obstacle,
- the table: the lower end of the capsule, minus its radius, minus the table height (skip link 1,
  which is bolted to the table),
- the pairs of links that could hit each other. Neighbours always touch, so they are not in the list.

**4. A move, checked at samples.** Split the straight joint move into n equal parts so that no joint
turns more than `step` in one part, and check all n + 1 poses, ends included. This is fast, and it can
miss things.

**5. How far can the arm move?** Turn joint i by a small angle. A point at distance r from its axis moves
r |dq_i|. How large can r get? The origin of frame i is a_i from the axis of joint i (its d_i goes along
the axis). Each later frame adds at most √(a_j² + d_j²). So

    reach_i = |a_i| + Σ_{j>i} √(a_j² + d_j²)            moved ≤ Σ_i |dq_i| reach_i

The second formula adds up all joints, and it is true for every point on the arm's centre lines. For the
UR5e, reach = (1.150, 1.150, 0.725, 0.199, 0.100, 0) m.

**6. A move, checked without gaps.** If the arm moves by at most m metres, no gap can shrink by more
than m. So look at the pose in the middle of the move:

- gap ≤ 0: it hits. Say no.
- gap larger than the most the arm can move from the middle to an end: the whole move is free. Say yes.
- otherwise: cut the move in two halves and ask again for each.

Stop with "no" when a piece moves the arm less than `min_move`. So a "yes" is a proof, and a "no" can
also mean "too close to tell". That is the safe way round. Near obstacles this check looks often, and
far away it looks once.

## What we measured

The scene is `toolbox/scene.py`: the UR5e, a table, and two posts with a bar across them.

- Your clearance and MuJoCo's own `mj_geomDistance` agreed to 3·10⁻¹⁶ m in 200 random poses.
- One clearance took about 0.4 ms in numpy on our machine.
- The straight move from `Q_START` to `Q_GOAL` goes through a post, 85 mm deep at the worst place.

Two moves that start at `Q_START` and stop just behind the post, 40% and 45% of the way to `Q_GOAL`:

| check | 40% | 45% |
|---|---|---|
| samples every 0.8 rad | "free" (wrong) | "free" (wrong) |
| samples every 0.3 rad or less | hit | hit |
| certified | not free, after 13 poses | not free |

A smaller step finds this post. It would miss a thinner one. The certified check has no step to choose.

**What this doesn't cover.** The capsules join the DH origins. A real UR5e has its upper arm beside
that line, and it carries a gripper and cables. For a real robot, use the shapes from its maker and add
a margin.

## Task

Implement `closest_on_segments`, `capsule_distance`, `arm_capsules`, `clearance`, `edge_free_sampled`,
`reach_bounds`, `motion_bound`, `edge_free_certified`.

    python -m labs.manipulators check lab29
