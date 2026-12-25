# Lab 34 · Send a trajectory and know when to stop

Module 11 (to a real robot) · 250 XP · browser twin: Module 11 of the web track (`s53-manipulators-m11`) ·
the last three tests need `mujoco`

## Intuition

You have a trajectory that is right on paper. Now a real arm gets it. What can go wrong? The joints are in another
order. The arm isn't where the trajectory starts. It asks for more speed than the motors have. Somebody left a box
in the way. The network cable falls out.

A good program looks for all of this. It checks **before** it sends, runs **slowly** the first time, and
**watches** while the arm moves. You will write that program. It talks to a pretend driver with a MuJoCo arm
behind it, which can have a wall in its way or lose its cable.

`follow` does the job that a trajectory controller does on a ROS 2 robot, with the same ideas: a path tolerance, a goal
tolerance and a goal time.

## Key maths, step by step

A trajectory is `{"names", "t", "q", "qd"}`: N points with time from the start, and the angles and speeds of the n joints
as (N, n) arrays.

**1. Reorder.** Find the column of each name you want and pick those columns, in `q` and in `qd`. Leave the
message as it was, because someone else may use it.

**2. Between two points.** Take the cubic that has the right angle and speed at both. With h = t_{i+1} − t_i,
s = (t − t_i)/h and d = q_{i+1} − q_i:

    q(s) = q_i + h q̇_i s + b s² + c s³
    b = 3d − h (2 q̇_i + q̇_{i+1})            c = −2d + h (q̇_i + q̇_{i+1})
    q̇ = q̇_i + (2 b s + 3 c s²) / h

Check it: at s = 1 the angle is q_i + d, and the speed is q̇_{i+1}. Before the first point and after the last one,
the arm rests.

**3. The real top speed.** The speed on each piece is a parabola in s, so it can be higher *between* the points than
at them. A move of 1 rad in 1 s that says "speed 0" at both ends reaches 1.5 rad/s in the middle. The top is where
2b + 6cs = 0, so

    s* = −b / (3c)        counts only if 0 < s* < 1

Look at both ends and at s*, for every piece and joint.

**4. Before sending.** `problems` returns a list of everything that is wrong: `"times"` (the first below 0 or not
increasing), `"start"` (the arm is somewhere else), `"position"` (a point outside the limits), `"speed"`. An empty list
means go. With bad times return only `["times"]`, because the speeds mean nothing then.

**5. Slower.** Multiply all times by k and divide all speeds by k. The path in space stays exactly the same. To have no joint
above a share of its limit:

    k = max(1, largest over the joints of peak / (share · limit))

The max with 1 means that it never makes a trajectory faster.

**6. Follow and watch.** Every dt, in this order:

1. Read the joint state, and match the joints **by name**.
2. Older than `max_age`? Status `"stale"`. We don't know where the arm is.
3. More than `path_tol` from the last command on some joint? Status `"path_tolerance"`. Something holds the arm.
4. Past the end: within `goal_tol` of the last point is `"succeeded"`. Still not there `goal_time` later is
   `"goal_tolerance"`.
5. Otherwise command `sample(traj, t)` and step.

**Stopping** means: command the angles that you measured last. If you only stop sending, the servos keep
pushing towards the old goal. That is what hurts.

## What we measured

A move with five points, where the first joint turns 1.7 rad. The UR5e's joint limit is π rad/s:

| duration | peak speed | |
|---|---|---|
| 3 s | 1.06 rad/s | fine |
| 1 s | 3.19 rad/s | `"speed"` |
| 0.8 s | 3.98 rad/s | `"speed"`; at half the limit it takes 2.03 s |

The same move against a wall. The impulse is force times time on the wall:

| duration | stopped after | impulse when stopped | impulse if nobody watches |
|---|---|---|---|
| 2 s | 0.91 s | 22 N s | 670 N s |
| 4 s | 1.81 s | 37 N s | 1003 N s |

When the state froze at 1.0 s, the 4 s move stopped as `"stale"` at 1.10 s. The 2 s move stopped as `"path_tolerance"`
already at 1.07 s: the command had run away from the last known angles before the state was 0.1 s old. Both are fine, because
the arm stopped.

**This doesn't make a robot safe.** Your loop runs on a normal computer that can hang. A real robot has a
safety system of its own, with force limits and an emergency stop. Set it up as the maker says, keep people out of the way,
and keep a hand near the stop button on the first run.

## Task

Implement `reorder`, `sample`, `peak_speeds`, `problems`, `slow_down`, `slow_enough`, `follow`.

    python -m labs.manipulators check lab34
    python -m labs.manipulators visual lab34   # the arm meets a wall, watched and not watched
