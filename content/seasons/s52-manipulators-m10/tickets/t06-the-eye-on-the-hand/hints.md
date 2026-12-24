With the wrist straight everything fits. Draw the hand from above with the wrist at 90°. On which side of the hand is the camera now?
---
The code turns the point and then adds the offset along the base's axes. But the offset turns with the hand.
---
In `to_base`, first add OFFSET to the point the camera reports. Then turn that sum by the wrist angle, and add the hand's position last.
