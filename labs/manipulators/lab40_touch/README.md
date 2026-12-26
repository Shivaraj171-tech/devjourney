# Lab 40 · Feel a touch, and keep your distance

Module 14 (next to people) · 250 XP · browser twin: Module 14 of the web track (`s56-manipulators-m14`) ·
the last four tests need `mujoco`

> **This lab clears nothing.** It teaches the ideas. Before a person works next to a real arm, somebody trained does a risk assessment, uses tested
> safety parts, and measures the forces, under ISO 10218 and the rules of your country.

## Intuition

You carry a tray through a dark room and bump into a chair. You notice at once, although there is no sensor on the tray: your arms had to push harder than
they expected. An arm can do the same. It knows its masses, so it knows which torques a motion needs. If something is left over, somebody is pushing.

The simple way compares the motor torque with M q̈ + C q̇ + g. But nobody measures q̈, and lab 39 showed what differences do to a noisy signal, and here you would need them twice. The **momentum
observer** (Alessandro De Luca and others) needs only q, q̇ and the torques.

A touch that you notice has already happened, though. So the second half of the lab is about distance and speed.

## Key maths, step by step

**1. Momentum.** Call p = M(q) q̇ the arm's momentum. The motors, gravity and the person change it. With the person's torques τ_ext,

    ṗ = τ + Cᵀ q̇ − g + τ_ext

This comes from M q̈ + C q̇ + g = τ + τ_ext and the property Ṁ = C + Cᵀ. There is no q̈ in it. The same property removes the Cᵀ, which our tools
don't give:

    Cᵀ q̇ − g = Ṁ q̇ − (C q̇ + g) = Ṁ q̇ − bias(q, q̇)

Take Ṁ as the change of M since the last call, divided by dt.

**2. The observer.** Add up everything you know about, and compare with the momentum you see:

    r = K ( p − p(0) − ∫ (τ + Ṁ q̇ − bias + r) dt )

r is on both sides, which makes it a filter: ṙ = K (τ_ext − r). So r goes to the person's torques like a low-pass with time constant 1/K. The large K sees faster, and
lets more noise through. In code, once every dt: add dt · (…) with the **last** r to the sum, then compute the new r.

**3. Where from?** A force F at the hand gives τ_ext = Jᵀ F. So solve Jᵀ F = r. This holds only if the hand was touched. From six torques alone you can't tell a push at the hand from
one at the elbow, except by which joints feel nothing.

**4. React.** A touch is |r| above a limit on some joint, several steps in a row. Then stop following the plan. Holding the last pose stiffly would keep pushing. Let the arm **float** instead, and slow down:

    τ = bias(q, q̇) − 10 M q̇            →            q̈ = −10 q̇

**5. Distance.** From the scanner's look until the arm stands still, both move:

    needed = v_person (t_react + v/b) + v t_react + v²/(2b) + extra

An arm needs it the other way round: how fast may I move, now that the person is this far away? That is a quadratic equation in v:

    v²/(2b) + (v_person/b + t_react) v + (v_person t_react + extra − gap) = 0

Take the positive root. If the last bracket isn't negative, not even an arm at rest has enough room, so the answer is 0.

t_react is the **worst** case. A scanner that looks every 0.1 s and answers 0.1 s later has a t_react of 0.2 s, because a look is used until the next
one replaces it. One of the tests shows what happens if you put in 0.1.

**6. What does the arm weigh?** In a bump the person doesn't feel all of the arm, only how hard it is to push the hand back along the direction u of the motion:

    m = 1 / (uᵀ J_v M⁻¹ J_vᵀ u)

This is one entry of lab 24's task-space inertia. It depends on the pose and on the direction.

**7. How fast may it touch?** The body part is a spring with stiffness k. When it has stopped the motion, ½ m v² = F² / (2k), so

    v = F / √(k m)            m = arm if it is clamped, 1 / (1/arm + 1/body) if it can give way

## What we measured

The UR5e (toolbox/near.py) moves for 1.5 s under computed torque. The hand's top speed is about 0.9 m/s.

| | largest \|r\| |
|---|---|
| nobody there | 0.02 Nm |
| 30 N at the hand | 19 Nm. `push_at_hand` said 30 N, in the right direction |
| 0.5, 1, 2 kg in the gripper that nobody told it about | 3.4, 6.8, 13.6 Nm |
| 2 kg that it knows about | 0.02 Nm |

So tell the arm what it carries. Otherwise the limit must be so high that it misses people.

**Somebody stands in the way.** A soft body part, 10 N/mm, limit 4 Nm, K = 50:

| speed at the touch | noticed after | force, watched | force if nobody watches |
|---|---|---|---|
| 0.93 m/s | 8 ms | 81 N | 380 N, and it keeps pushing |
| 0.46 m/s | 11 ms | 42 N | 376 N, and it keeps pushing |
| 0.23 m/s | 15 ms | 21 N | 376 N, and it keeps pushing |

Read the third column again. Half the speed gives half the force. A faster observer (K = 200) or a lower limit changed it by a few newtons only.
**The first knock is decided by the speed, before anyone notices anything.** Watching takes away what comes after it, which is much worse.

**The bump.** Your `mass_felt` and v √(k m) against MuJoCo, at 0.25 m/s and 75 N/mm: 71 and 71 N along x, 54 and 55 N along y, 110 and 110 N along z.

**Don't take these masses for a real arm.** Ours feel 0.6 to 2.6 kg at the hand. But the model has no motors in it. Through the gears a motor's rotor feels many times
heavier, and the wrists carry covers, cables and a tool. The simple rule that papers quote from ISO/TS 15066, half of the moving mass plus the load, gives
8.9 kg for this arm, and so a lower and safer speed.

**About the numbers.** 75 N/mm and 0.6 kg for a hand, 140 N for a clamped one and twice that for a short bump are what research papers quote from ISO/TS 15066. We haven't read
the standard itself. Most of that document has since moved into ISO 10218-2, edition 2025. Look up the current one. The 1.6 m/s for a walking person is a common
assumption, and people can be faster.

## Task

Implement `TouchObserver.update`, `push_at_hand`, `guarded_run`, `needed_gap`, `allowed_speed`, `mass_felt`, `touch_speed`.

    python -m labs.manipulators check lab40
    python -m labs.manipulators visual lab40   # somebody in the way, watched and not watched
