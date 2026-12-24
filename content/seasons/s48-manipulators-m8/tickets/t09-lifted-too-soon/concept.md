**Pick and place: a list of phases**

**The bus driver and the door**

A bus driver closes the doors and drives off when the light on the dashboard says "closed". Not when they pressed the button, and not after counting to three. The light tells them that the door has done its part. Pressing the button only tells them that they have done theirs.

A robot program is full of these moments. A command has gone out, and something has to happen in the world before the next step makes sense.

**Seven phases**

A pick and place is a list of phases, each with one job and one condition for being done:

```text
down     arm moves to the box          done when the arm has arrived
close    fingers squeeze               done when the force is there
lift     arm goes up                   done when the arm has arrived
carry    arm goes across               done when the arm has arrived
lower    arm goes down to the tray     done when the arm has arrived
open     fingers let go                done when the force is gone
away     arm goes up                   the end
```

Such a list with rules for the next step is called a **state machine**. It's plain, and that is its strength: at any moment you can say where the robot is and what it's waiting for. The log writes itself.

**Force takes time**

A gripper doesn't jump to its force. The fingers travel, touch, and then pressure builds up. As a simple model, the force closes a fixed share of the remaining gap in every moment:

```text
force(t) = command · (1 - exp(-t / lag))
```

After one lag the force is at 63%, after two at 86%, after three at 95%. Our gripper has a lag of 0.3 s, and it is told to press 1.5 times as hard as the box needs. So it passes the needed force after 0.3 · ln 3 = 0.33 s.

With less air pressure the command itself is lower, and the same point comes later. That is why a wait that was tuned once will be wrong some day.

**A race between the lift and the grip**

The box needs 13.9 N per finger. The lift covers 20 cm in 0.5 s and starts at the same moment as the fingers. How far is the gripper by the time the grip can carry the box?

```python
import math

need, command, lag = 13.9, 1.5 * 13.9, 0.3
def height(t, T=0.5, h=0.2):
    s = min(1.0, t / T)
    return h * (10 * s**3 - 15 * s**4 + 6 * s**5)

for t in (0.0, 0.1, 0.2, 0.3, 0.4):
    force = command * (1 - math.exp(-t / lag))
    print(round(t, 1), "s: force", round(force, 1), "N | gripper up by", round(100 * height(t), 1), "cm | enough:", force >= need)
print("enough after", round(lag * math.log(3), 2), "s")
# Output:
# 0.0 s: force 0.0 N | gripper up by 0.0 cm | enough: False
# 0.1 s: force 5.9 N | gripper up by 1.2 cm | enough: False
# 0.2 s: force 10.1 N | gripper up by 6.3 cm | enough: False
# 0.3 s: force 13.2 N | gripper up by 13.7 cm | enough: False
# 0.4 s: force 15.4 N | gripper up by 18.8 cm | enough: True
# enough after 0.33 s
```

At 0.2 s the gripper is 6 cm up. The pads are only a few centimetres high, so they have already slid off the box. The force that comes later closes on air.

**Everything in one move**

Look at what is needed for this one box. A frame for the camera, the box and the gripper. A grasp pose that fits, on the side that's closest. Inverse kinematics, always from the last solution, so that the elbow doesn't flip. Smooth plans between the poses. Torques that make a heavy arm follow them. A squeeze for the fastest part of the lift. And a list of phases that ties it together.

Each part was tested on its own, and all of them passed. The incident sat in between, in the step from one part to the next. That's where they usually sit.

**Ask what each step waits for**

When an AI writes a sequence for a machine, go through it step by step and ask one question: how does it know that the step is done? "I sent the command" is the wrong answer. So is "enough time has passed", unless nothing better can be measured. Then test it with a slower gripper, a heavier box and a missing box. A sequence that only works at one speed is a recording, and the world doesn't play along with recordings.
