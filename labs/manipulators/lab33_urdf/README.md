# Lab 33 · Read a URDF and check it three ways

Module 11 (to a real robot) · 180 XP · browser twin: Module 11 of the web track (`s53-manipulators-m11`) ·
one test compares with MuJoCo if `mujoco` is installed

## Intuition

Nobody at work hands you a DH table. You get a **URDF**: a text file (XML) that lists the robot's links and the
joints between them. ROS, MuJoCo and most robot tools read it.

A URDF says for each joint: here is where it sits on the link before it, this is its axis, these are its limits.
The joints can be in any order. The file is a **tree**, because an arm on a stand with a gripper branches at the fingers.

You will read such a file with Python's own XML reader and compute where the hand is. Then you check the
answer against the DH table of lab 06, the screws of lab 07, and MuJoCo's reader. If four ways that share
no code give the same pose, you can trust it.

## Key maths, step by step

**1. Roll, pitch, yaw.** `rpy="r p y"` means: turn by r about the parent's x axis, then by p about the parent's y
axis, then by y about the parent's z axis. The axes stay fixed, so later turns go on the left:

    R = Rz(y) Ry(p) Rx(r)

**2. Read the joints.** `ET.fromstring(xml).findall("joint")` gives the joints. For each one take

- attributes `name` and `type`; the `link` attribute of `<parent>` and `<child>`,
- `<origin xyz="…" rpy="…"/>` as a 4×4 transform,
- `<axis xyz="…"/>`, made a unit vector,
- `<limit lower upper velocity/>`.

A file may leave things out. Then xyz and rpy are 0 0 0 and the axis is **1 0 0**, which is x, not z. We
give a joint without limits infinite ones.

**3. The way from base to tip.** Every link except the first has exactly one joint above it. So start at the tip and
walk up: child, joint, parent, until you reach the base. Then reverse. If you run out of joints first, there
is no way.

**4. Forward kinematics.** For each joint on the way: **first the place, then the motion**.

    T = Π origin_i · motion_i(q_i)

    revolute, continuous:  turn by q about the axis (lab 03's exp_so3)
    prismatic:             slide by q along the axis
    fixed:                 nothing

Swap the two and the joint turns about the wrong point.

**5. Screws for lab 07.** Put all joints at 0 and walk along the origins. At each moving joint you know its axis ω
and a point p on it, both in the base frame:

    revolute: S = (ω, −ω × p)            prismatic: S = (0, axis)

M is the pose of the tip at the end of the walk. Now `fk_space(M, S, q)` of lab 07 works for any URDF.

**6. Names, not positions.** A robot's driver sends joint angles with names, in an order of its own. Many arms send
the elbow first. Always match by name (`in_order`), and let a missing name be an error. `outside_limits` returns
the joints that are outside what the file allows.

## What we measured

The file is `UR5E_URDF` in `toolbox/urdf.py`: the UR5e's joint origins and limits from Universal Robots' own
description, on a stand and with a two-finger gripper that we made up. Its joints are out of order on purpose.

| your URDF kinematics against | largest difference |
|---|---|
| the DH table (lab 06) | 3·10⁻¹⁶ |
| MuJoCo's own URDF reader (hand and both fingers) | 1.2·10⁻¹⁵ |
| the screws of step 5 (lab 07) | 10⁻¹⁵ |

That is rounding, nothing else.

**On a real robot** the file has rounded, ideal numbers. Universal Robots measures each arm in the factory and
ships its corrections with it. Their ROS 2 driver has a tool that reads them out, and its documentation tells you to do that.

## Task

Implement `rpy_matrix`, `parse_joints`, `chain_to`, `joint_motion`, `fk_urdf`, `screws_from_urdf`, `in_order`,
`outside_limits`. `numbers` is given.

    python -m labs.manipulators check lab33
