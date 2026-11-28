**From:** Rosa (Robotics Engineer)
**Ticket:** PYR-105: Grabby aims wide of every box off the diagonal

Rosa. The camera finds a box, `heading()` in `armlog/aim.py` turns it into a shoulder angle, and `at_target()` says when the gripper has arrived.
Box #57, 1.2 m out along the table edge, bearing 0°. Grabby turned to 90° and pointed at the fridge. Box #58 at 30°: it went to 60°.
Box #59 at 45° it aimed at perfectly. Then the gripper stopped well under a millimetre from it and kept hunting for 30 s, until the move timed out.
Fix both. The Lab viewer swings a one-link arm to the angle your `heading()` gives, with each box drawn where it really is.
