Module 3 had this: the power at the joints equals the power at the gripper. Write both down, tau · qdot and F · v, and put v = J qdot into the second one.
---
J turns joint speeds into gripper speeds. Which matrix goes the other way round for forces, from the gripper back to the joints? For this arm both are 3 by 3, so Python has no reason to complain.
---
In the last line of `controller` the force has to go through the transpose of J. `transpose` is imported already, for exactly this.
