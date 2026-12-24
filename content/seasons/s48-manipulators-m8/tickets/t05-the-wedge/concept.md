**Antipodal grasps: a line inside both cones**

**Wet soap**

Squeeze a wet bar of soap between two fingers. If its sides are parallel you can hold it. If they slope towards each other, it shoots away, towards the thick end. The harder you press, the faster it goes.

Nothing is wrong with your strength. The surface just isn't facing your finger.

**One line, two cones**

Two fingers can only squeeze along the line that joins them. For finger 1 the force points from p1 to p2, for finger 2 from p2 to p1. Each of these forces must lie inside the friction cone of its own contact:

```text
angle( p2 - p1 , n1 )  <=  atan(mu)
angle( p1 - p2 , n2 )  <=  atan(mu)
```

n1 and n2 are the normals pointing into the object. A pair of contacts that meets both conditions is called **antipodal**.

The worse of the two decides. A finger that sits perfectly doesn't help one that slips.

**Sharing the slope**

One side of our wedge is vertical, the other leans in by 35°. A level line leans 0° at finger 1 and 35° at finger 2. Tilt the line by t and the leans become t and 35° - t. Whatever you take from one, you give to the other.

The best you can do is to share: 17.5° each. So a wedge of 35° can be held if atan(mu) is at least 17.5°, which means mu >= 0.32. With a level line you would need mu >= 0.70.

In general, two flat sides at an angle w to each other need atan(mu) >= w / 2, if the shape has room for the tilted line.

**Seven lines across the wedge**

How far each finger leans for seven tilts, and what friction with mu = 0.45 says:

```python
import math

slope, limit = 35.0, math.degrees(math.atan(0.45))
print("friction allows", round(limit, 1), "degrees")
for tilt in (0, 5, 11, 17.5, 24, 30, 35):
    one, two = abs(tilt), abs(slope - tilt)
    verdict = "holds" if max(one, two) <= limit else "slips"
    print("tilt", tilt, "| finger 1:", one, "| finger 2:", two, "|", verdict)
# Output:
# friction allows 24.2 degrees
# tilt 0 | finger 1: 0 | finger 2: 35.0 | slips
# tilt 5 | finger 1: 5 | finger 2: 30.0 | slips
# tilt 11 | finger 1: 11 | finger 2: 24.0 | holds
# tilt 17.5 | finger 1: 17.5 | finger 2: 17.5 | holds
# tilt 24 | finger 1: 24 | finger 2: 11.0 | holds
# tilt 30 | finger 1: 30 | finger 2: 5.0 | slips
# tilt 35 | finger 1: 35 | finger 2: 0.0 | slips
```

There is a window of tilts that work, from about 11° to 24°. The middle of the window is the safest choice, because the real wedge won't stand exactly where the camera says it does.

**Finding pairs on a real object**

A camera gives you a cloud of surface points with estimated normals. A common and simple recipe is to sample: take a point, shoot a line from it into the object somewhere inside its friction cone, find where the line comes out, and check the second cone there. Keep the good ones, throw away those that are wider than the gripper opens or that the hand can't get to, and rank what is left.

This recipe doesn't know about weight. A pair near one end of a long bar may be antipodal and still let the bar swing down, because two small contacts can hardly resist a turn about the line between them. The next tickets look at that.

**Swap the fingers**

A grasp doesn't change when you call the left finger "2" and the right one "1". So any function an AI writes for a pair of contacts has to give the same answer when you swap them. That test takes one line, needs no drawing, and finds every version that forgot a finger or a sign. Then test an object with sides that aren't parallel. On a box both leans are equal, and half a check looks like a whole one.
