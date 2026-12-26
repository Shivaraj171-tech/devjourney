# Lab 41 · Seven joints for six numbers

Module 15 (a joint to spare) · 220 XP · browser twin: Module 15 of the web track (`s57-manipulators-m15`) ·
the last test drives a seven-joint MuJoCo arm if `mujoco` is installed

## Intuition

Put your hand flat on the table and move your elbow. Your hand stays, and the arm moves all the same. An arm with seven joints can do that too, because
a pose of the hand has only six numbers.

In the web track you had three joints in a plane. Here you have seven in space, and nearly the same formulas. The arm is our own made-up one (`ARM7_DH` in
`toolbox/robots.py`), laid out like many real seven-joint arms: three axes meet in the shoulder, one is the elbow, three meet in the wrist.

You'll let it drive ten laps on a small circle. The hand looks perfect. Watch the elbow.

## Key maths, step by step

J is now 6 × 7. It has no inverse, and infinitely many joint speeds give the same hand velocity V.

**1. The smallest one.** Of all q̇ with J q̇ = V, the one with the smallest sum of squares is

    q̇ = Jᵀ (J Jᵀ)⁻¹ V

The matrix Jᵀ (J Jᵀ)⁻¹ is the **pseudo-inverse** J⁺. It exists as long as the arm isn't at a singularity.

**2. The self-motion.** There is one direction s with J s = 0. In the plane it was a cross product. In general it's the last row of Vᵀ in the
SVD of J: the only one of the seven that has no singular value.

**3. A wish.** Take any joint speeds you would like to have. Added as they are, they push the hand away. So take off exactly the part that does:

    q̇ = J⁺ V + wish − J⁺ (J wish)

The hand gets V, always. Along s the wish comes true.

**4. Costs.** The shoulder carries the whole arm, so perhaps it should move less. With costs c_i on the diagonal of C, the smallest Σ c_i q̇_i² comes from

    q̇ = C⁻¹ Jᵀ (J C⁻¹ Jᵀ)⁻¹ V

**5. Two good wishes.** Towards the middle of each joint's range: pull · ((q_min + q_max)/2 − q). Or towards a home pose: pull · (q_home − q).

**6. A second task.** Often the wish isn't about joints but about something else, such as "joint 1 stands still" or "the elbow rises with 5 cm/s". Write it as J₂ q̇ = v₂. The first task leaves the
room N = 1 − J⁺ J. In this room, look for the z that does the rest:

    q̇₁ = J⁺ V            (J₂ N) z = v₂ − J₂ q̇₁            q̇ = q̇₁ + N z

If the second task contradicts the first, J₂ N is close to zero and z would explode. So use a damped inverse: Aᵀ (A Aᵀ + λ²)⁻¹ with A = J₂ N. The N in front of z makes sure that
the hand never pays for it. This is **task priority** (Yoshihiko Nakamura and others, 1987).

**7. Drive.** Speeds alone forget where the hand should be, so pull it back, as in lab 11:

    V = V_desired + 5 · [p_desired − p;  log(R_desired Rᵀ)]

## What we measured

Ten laps of 4 s on a circle with radius 12 cm, in MuJoCo. "Room used" is 100 % at a joint's stop:

| | hand off by at most | arm after 1 lap | after 10 laps | room used |
|---|---|---|---|---|
| least motion | 8.6 mm | 0.21 rad off | 3.1 rad off | **110 %** |
| shoulder joints cost 10 | 3.1 mm | 0.02 rad | 0.23 rad | 92 % |
| wish: home | 2.3 mm | 0.01 rad | 0.01 rad | 92 % |
| wish: middle | 2.3 mm | 0.03 rad | 0.03 rad | 92 % |
| wish, simply added | 21.6 mm | | | 90 % |

- **Least motion is the smallest motion at each moment, and not over a lap.** The arm crept by about 0.2 rad every lap. In the ninth lap a joint passed its stop. On a real arm, that is a stop in the
  middle of the night, with a program that worked all day.
- Staying near home cost almost nothing: the sum of the squared speeds in the first lap was 0.0393 instead of 0.0391.
- Costs only make the creeping slower. They don't end it.
- The last row is the mistake from the web track: a wish that pushes the hand.

**Good to know.**

- Klein and Huang described this creeping in 1983. A path that closes for the hand doesn't have to close for the joints.
- One spare joint fulfils **one** exact extra wish. More wishes get a compromise.
- A six-joint arm such as the UR5e has one to spare as well, if the job doesn't care how the tool is turned about its own axis.

## Task

Implement `least`, `self_motion`, `with_wish`, `least_weighted`, `to_middle`, `two_tasks`, `follow`.

    python -m labs.manipulators check lab41
    python -m labs.manipulators visual lab41   # ten laps with and without a home
