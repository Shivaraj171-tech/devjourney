**An arrow is a pair of numbers**

A vector is an arrow: so much across, so much up. (0.3, 0.1) means 0.3 across and 0.1 up, wherever you start.

**Adding puts arrows end to end**

Follow one arrow, then the other. Add the across parts, and add the up parts. That is how an arm works: the gripper is the upper arm's arrow plus the forearm's arrow.

**From here to there is a subtraction**

The arrow from the gripper to the box is **box minus gripper**. End minus start, on each axis.

```python
gripper, box = (0.4, 0.2), (0.6, 0.6)
arrow = (box[0] - gripper[0], box[1] - gripper[1])
print(round(arrow[0], 1), round(arrow[1], 1))   # 0.2 0.4
```

**Scaling makes an arrow longer or shorter**

Multiply both parts by the same number. Half of (0.2, 0.4) is (0.1, 0.2), in the same direction. So half a step towards the box is gripper + 0.5 × arrow.

**Position or arrow?**

The box's position is itself an arrow, but from the origin. It equals the way from the gripper only when the gripper is at the origin. Test from a different start.
