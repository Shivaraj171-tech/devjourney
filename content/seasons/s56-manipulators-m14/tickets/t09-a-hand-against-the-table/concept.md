**How hard is a touch?**

Think of the hand as a spring. The arm pushes it in until the energy of the motion is used up:

```text
½ · m · v² = F² / (2 · k)      so      v = F / √(k · m)
```

F is the largest force you allow, k the stiffness of the body part, and m the mass that counts. Ask for half the force, and you get half the speed.

**Free, or against the table**

A free hand gives way. Then the two masses count like a single small one:

```text
m = 1 / (1/arm + 1/body)
```

That is less than the lighter of the two. A hand between arm and table can't give way. Then the whole arm counts, m = arm.

```python
import math
k, arm, hand = 75_000, 15.0, 0.6
free = 1 / (1 / arm + 1 / hand)
print(round(280 / math.sqrt(k * free), 2), round(140 / math.sqrt(k * arm), 2))
# 1.35 0.13
```

Ten times slower, for the same hand.

**Whose numbers these are**

The method and the values for a hand (75 N/mm, 0.6 kg, 140 N clamped, twice that for a short bump) come from ISO/TS 15066, as research papers quote it. We haven't read the standard itself. It also limits the **pressure**, and a sharp edge is dangerous at any force.

Before people work at a real arm, somebody trained does a risk assessment and measures the forces with an instrument. A formula isn't enough.
