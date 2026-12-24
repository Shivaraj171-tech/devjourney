**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-707: Pull the gripper to the box, please

People want to say "gripper over there", and the joints are our problem. We could run inverse kinematics first. There is a shorter way: imagine a rubber band from the gripper to the box, work out its pull, and find the joint torques that make the gripper feel that pull.
`ctrl/task_space.py` does it for the three-joint arm. The force itself comes out right, I checked. The arm starts towards the box, gets close, then thrashes about and ends 64 cm away from it.
Byte's comment on the job is "shapes match, 3 by 3". They do.
One line from the test: the motors put in 82 W while the pull at the gripper takes 21 W away. Those two should be the same number.
