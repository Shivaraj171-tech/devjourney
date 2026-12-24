**Module 8 on one page: grasping**

**From one finger to a whole pick**

It all starts with one rule: a finger pushes, and its drag is limited by friction. Each ticket asked that rule a bigger question.

```text
one contact        does this force hold?              friction cone
two contacts       how hard to press?                 squeeze, with the move's acceleration
the object         does it stay at rest?              wrenches add up to zero
finger forces      who carries what?                  smallest forces + internal squeeze
contact places     where can two fingers press?       antipodal: the line lies in both cones
any trouble        is there always an answer?         force closure
a number           how good is the worst case?        epsilon
the arm            how does the hand get there?       grasp pose, symmetry, shortest turn
the sequence       when does the next step start?     phases with conditions
```

**The formulas in one place**

```text
split:        fn = f · n,   ft = f - fn n            n points into the object
cone:         fn >= 0  and  |ft| <= mu fn            half-angle atan(mu)
squeeze:      N = m (g + a) / (2 mu)                 per finger, two fingers, times a margin
wrench:       w = [ (p - c) x f , f ]                same point c for all of them
balance:      G f = - load                           f = Gᵀ (G Gᵀ)⁻¹ (-load) + s · (squeeze)
antipodal:    lean at both fingers <= atan(mu)       wedge of angle w: atan(mu) >= w / 2
closure:      full rank, and no plane with all primitive wrenches on one side
epsilon:      distance from the origin to the nearest face of the hull, moments divided by L
grasp pose:   R = Rz(yaw) Rx(180°)                   yaw = box + k · 90°, smallest wrapped turn
gripper lag:  force(t) = command (1 - exp(-t / lag))
```

**One box, checked from end to end**

A box of 0.6 kg, 6 cm wide, mu = 0.5, lifted 30 cm in 0.8 s, by two fingers of which one sits 1 cm higher. The gripper has a lag of 0.25 s:

```python
import math

mass, width, mu, g = 0.6, 0.06, 0.5, 9.81
a = 10 / 3 ** 0.5 * 0.3 / 0.8 ** 2
level = mass * (g + a) / (2 * mu)
need = mass * (g + a) / (2 * (mu - 0.01 / width))
command = 1.5 * need
lean = math.degrees(math.atan2(0.01, width))
print("largest acceleration", round(a, 2), "m/s²")
print("level fingers", round(level, 2), "N")
print("squeeze needed", round(need, 2), "N, command", round(command, 2), "N")
print("squeeze line leans", round(lean, 1), "of", round(math.degrees(math.atan(mu)), 1), "degrees allowed")
print("wait before the lift", round(-0.25 * math.log(1 - need / command), 2), "s")
# Output:
# largest acceleration 2.71 m/s²
# level fingers 7.51 N
# squeeze needed 11.26 N, command 16.9 N
# squeeze line leans 9.5 of 26.6 degrees allowed
# wait before the lift 0.27 s
```

The fingers push along two lines 1 cm apart, and that pair of pushes tries to turn the box. Friction has to hold the turn as well as the weight, and it has 6 cm to do it with. That takes 0.01 / 0.06 off mu, so this box needs half as much squeeze again as with level fingers.

**What broke, ticket by ticket**

A finger that was allowed to pull. A squeeze for a box that hangs still. Moments about the wrong point. Forces that balanced and didn't press. A wedge checked from one side. A grasp that pushed from one side only. Newton metres added to newtons. A wrist that didn't know about full turns. And a lift that didn't wait for the fingers.

Look at how many of them were one half of a condition: one finger of two, one side of the plane, one direction, one test out of two. A half-checked grasp looks fine until something comes from the other half.

**Five checks for grasp code from an AI**

First, a pulling force and a diagonal drag: does it refuse the one, and treat the other like every drag? Second, move the whole scene, or change metres to millimetres: does the answer stay? Third, swap the fingers: same answer? Fourth, compare with brute force: go through many directions of trouble and look for one without an answer. Fifth, run the whole pick with a slow gripper and a box that isn't there: what does the arm do?

The first four need no robot. The fifth needs a simulator, or a cell with a fence around it and your hand on the button.
