The error depends on where the move started. Which part of the controller still knows the starting pose while the arm is somewhere else?
---
The holding torque is right for exactly one pose. A controller runs at every tick and gets the current angles handed to it, so the weight can be worked out fresh each time.
---
Move the `gravity_torques` line inside `controller`, and ask for the pose the arm is in now. The starting pose is then not needed for anything.
