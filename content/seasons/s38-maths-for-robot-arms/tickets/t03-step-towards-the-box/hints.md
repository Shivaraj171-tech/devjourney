The check from (0, 0) passes and the others fail. What is special about starting from the origin?
---
The code adds the box's position to the gripper. The box's position is the arrow from (0, 0) to the box. You need the arrow from the gripper to the box.
---
The file already has `subtract`. Make `way` the box minus the gripper, in that order, and the rest of the function is right.
