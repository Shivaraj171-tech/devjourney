**Joint angles that carry on past 180°**

**Five to twelve, five past twelve**

The minute hand goes from 59 to 1. Did it move 2 minutes forward or 58 minutes back? You know it's 2, because clocks don't run backwards. But if somebody hands you only the numbers and you draw a straight line between them, you'll draw 59, 58, 57, all the way down to 1.

That's what happened to joint 1. IK reports angles between -180° and 180°. The joint turned steadily through 177.6° to 180.6°, and the second number was reported as -179.4°. Same pose, different number. The interpolator between samples only sees numbers.

**Nearest version of the same angle**

An angle a and a + 360° n are the same pose, for any whole number n. From all those versions, choose the one closest to where the joint was a moment ago:

```text
step  = wrap(a_reported - a_previous)         wrapped into (-180°, 180°]
a_new = a_previous + step
```

Wrapping the **difference** finds the short way. Adding it to the previous angle keeps the count of whole turns. Do this sample after sample, always against the previous output. The numbers may leave the ±180° range, and they are meant to.

**What has to be true for this to work**

The rule assumes that the joint really did go the short way, so it can't have turned more than 180° between two samples. With 17 samples along a 35 cm line the largest step is under 4°. With three samples across the whole workspace the assumption can fail, and nothing in the numbers would tell you.

It also assumes the IK stayed on one branch. If the solver flips from elbow up to elbow down, unwrapping doesn't help. That jump is real.

**Belt 4, in the numbers**

Four reported samples from the log around the crossing. First wrapped, then continuous, with the largest step in each:

```python
def wrap(a):
    a = (a + 180) % 360 - 180
    return a if a != -180 else 180.0

reported = [175.2, 177.6, -179.4, -176.1]
smooth = [reported[0]]
for a in reported[1:]:
    smooth.append(smooth[-1] + wrap(a - smooth[-1]))

def biggest(q):
    return max(abs(b - a) for a, b in zip(q, q[1:]))

print([round(a, 1) for a in smooth], round(biggest(reported), 1), round(biggest(smooth), 1))
# Output:
# [175.2, 177.6, 180.6, 183.9] 357.0 3.3
```

Spread over 8 ticks, a step of 357° is 44.6° per tick. The log has that number in it.

**How many turns does the joint have?**

A real joint has cables inside and a finite range. Grabby-6's joints can turn ±360°, so 201° is allowed. After unwrapping, check every angle against the joint's real range. A line that keeps circling the base adds up: 201°, then 340°, then past the end.

If the range runs out, neither version of the angle is drivable. You need another IK solution, or a stop on the way to unwind. The one thing you must not do is wrap the number and send it, because that is a full turn at speed.

**Cross the line on purpose**

Belts 1 to 3 never came near 180°, so "it ran fine all afternoon" proved nothing. When an AI tidies angle code, run a path that crosses 180° in both directions and look at the biggest step between consecutive set-points. That single number would have stopped this change. Wrapped angles are fine in a log. They are not fine as motor commands.
