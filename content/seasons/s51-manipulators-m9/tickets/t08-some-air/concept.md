**Plans are exact, arms aren't**

A plan can pass a post at a distance of 0.1 mm. The real arm is a little off, and the camera that measured the post is too. So leave some air. That is the **margin**, also called clearance.

**Make the posts bigger**

There is no need to touch the planner. Add the margin to the radius of every post, and plan as before. What is free among the fat posts has air among the real ones.

**What goes into the margin**

```text
error       how far arm and posts can be from where you think, in metres
reaction    speed · reaction time, travelled before the brakes begin
braking     speed² / (2 · deceleration)
```

**Braking grows with the square**

Twice the speed means four times the braking distance. At walking pace it hides behind the other two terms.

```python
for v in (0.25, 0.5, 1.0):
    print(v, "m/s:", round(v * 0.05, 3), "+", round(v ** 2 / (2 * 5), 3))
# 0.25 m/s: 0.013 + 0.006
# 0.5 m/s: 0.025 + 0.025
# 1.0 m/s: 0.05 + 0.1
```

**Too much air is a problem too**

With posts blown up far enough, the gap between them closes and the planner finds nothing. Then drive slower. A smaller speed buys back the room.

This is for planning. Safety around people follows its own rules and standards, with certified hardware.
