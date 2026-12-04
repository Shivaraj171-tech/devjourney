**From:** Rosa (Robotics Engineer)

Grabby's shoulder has to swing from the pickup spot to the tray. If the motor just jumped to the new angle, the box would fly off. So the planner gives the joint a smooth curve in time: a polynomial that starts and stops at rest. This is the trajectory question that turns up on almost every manipulators paper.
