# Lab 30 · RRT-Connect: the UR5e around two posts

Module 9 (moving around obstacles) · 250 XP · browser twin: Module 9 of the web track (`s51-manipulators-m9`) ·
the last test drives the arm in MuJoCo if `mujoco` is installed

## Intuition

In lab 29 the straight move from `Q_START` to `Q_GOAL` went through a post. We need a way around it. In
two dimensions you can draw a map of free poses and search it. With six joints a map with only 50 steps per
joint has 50⁶, about 16 billion, cells. Nobody fills that.

So don't make a map. Grow a **tree** instead: pick a random pose, find the tree's nearest node, and grow one
short step from there towards it, if that step is free. **RRT-Connect** (James Kuffner and Steven LaValle,
2000) grows two trees, one from the start and one from the goal, and lets each reach for the other. When they
meet, you have a path.

The path is ugly, because it is random. So shorten it, give it a time, and send it to the arm.

## Key maths, step by step

A pose is a vector of 6 joint angles, and distance is the plain length ‖q₂ − q₁‖ in radians. The function
`edge_ok(p, q)` says whether the straight move from p to q is free. In the tests it is your lab 29 check
with a margin of 20 mm.

**1. Steer and nearest.** Steer goes from q_from towards q_to by at most `step`:

    q_new = q_to                                          if ‖q_to − q_from‖ ≤ step
    q_new = q_from + step (q_to − q_from) / ‖q_to − q_from‖     otherwise

**2. A tree.** Two lists: `q`, the poses, and `parent`, the index each one grew from (`None` for the root).
To extend: nearest node, steer, check the short move, append. To read a branch: follow the parents to the
root, then reverse.

**3. Two trees.** In each round:

1. Extend tree A one step towards a random pose. If blocked, skip to 3.
2. Extend tree B towards A's new node, again and again, until it arrives or is blocked. If it arrives, join
   the two branches.
3. Swap A and B, so that both grow.

Take care when joining: after a swap, A is the tree of the *goal*. The path must still run from start to
goal, and the meeting pose must appear once.

**4. Shortcuts.** Pick two random points on the path, also in the middle of a segment. If the straight move
between them is free, it replaces everything in between. Repeat 150 times. Every shortcut makes the path
shorter or keeps its length, by the triangle inequality.

**5. Time.** Let the arm stop at every corner. Each segment is a quintic (lab 16) with D = |q₂ − q₁| for each
joint. A quintic over T seconds has

    peak speed 1.875 D / T            peak acceleration (10/√3) D / T²

so T = max over the joints of 1.875 D / v_max and √((10/√3) D / a_max). Round T up to a whole number
of `dt`. All joints share the T, so the arm stays on the straight line that you checked.

**6. Drive it.** Send one row every dt to the position servos and measure. The servos follow a little behind,
so the arm isn't exactly on the path. That is one reason for the margin.

## What we measured

8 random seeds, each with three margins (24 plans):

| | |
|---|---|
| plans found | 24 of 24 |
| nodes in both trees | 36 to 137 |
| planning time (numpy, our machine) | 0.4 to 1.3 s, and 1.3 to 2.5 s with shortcuts |
| path length | about 7 to 21 rad before the shortcuts, 4 to 10 rad after |
| duration of the move | 4 to 8 s |
| servo lag | 0.02 to 0.045 rad |

The smallest distance MuJoCo saw while the arm moved:

| margin in the plan | smallest distance |
|---|---|
| 0 | 2 to 7 mm |
| 20 mm | 22 to 27 mm |

With margin 0 the arm got through here, by millimetres and by luck. A real robot has a camera and a tool that
are off by more than that.

**Good to know.**

- RRT-Connect finds *a* path, not the shortest one. Another seed gives another path.
- If no path exists it can't tell you. It only stops after `max_iters`.
- Stopping at each corner costs time. Real planners round the corners, and then they must check the
  rounded path again (web track, "The cut corner").

## Task

Implement `steer`, `nearest`, `extend`, `branch`, `rrt_connect`, `shortcut`, `time_path`, `execute`.
`path_length` is given.

    python -m labs.manipulators check lab30
    python -m labs.manipulators visual lab30   # the hand's way around the posts, before and after shortcuts
