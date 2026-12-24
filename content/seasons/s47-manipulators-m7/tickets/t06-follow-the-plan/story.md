**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-706: The arm trails its plan by five degrees

So far we gave the arm a goal and let the springs sort it out. The conveyor needs more: at every moment the gripper has to be where Module 5's plan says.
`ctrl/computed.py` uses the whole model for that. It takes the errors, asks for an acceleration that shrinks them, and lets inverse dynamics work out the torques. With an exact model the arm should sit on the plan.
It doesn't. In a 1 second move the shoulder trails by 0.09 rad while it speeds up, and runs ahead by nearly as much while it brakes. It starts exactly on the plan, so nobody pushed it off.
Raising the gains makes the error smaller and the arm harsher. I'd rather know what is missing. For the chart I started the shoulder 0.4 rad ahead of its plan on purpose. It shows both joints' errors, next to the one that the theory promises.
