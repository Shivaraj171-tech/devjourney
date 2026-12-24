**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-507: Parts drop halfway along the line

Interpolating joint angles is simple and safe, but the gripper doesn't travel in a straight line. On Grabby-6 a 59 cm move bows 9 cm to the side, which is enough to hit the tote wall. For the last stretch to the belt I need the flange itself to go straight, turning steadily as it goes.
`traj/line.py` interpolates the pose and solves IK at every sample with your Newton solver from Module 4. The position is spot on. The orientation is not. The part hardly turns at first, whips round in the middle, then hardly turns again, and suction gives up. The validator on the controller logs "target orientation is not a rotation matrix" for every sample except the first and the last.
The chart compares your line with the joint-space move. In the 3D view the trail should lie on the thin line while the flange turns evenly.
