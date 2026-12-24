**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-608: The falling arm gains energy

Turn the question round. Given the torques, what does the arm do? That's what a simulator has to answer, and we want one, so that new code can crash an arm that doesn't exist.
`dyn/forward.py` divides each joint's leftover torque by that joint's own inertia. I tried the simplest experiment there is: switch the motors off and let the arm drop. In half a second its total energy changes by 8 joules. Nobody pushed it.
Second experiment. Arm level, held against gravity, then one extra newton metre at the elbow. The code says the shoulder doesn't notice. On the bench the upper arm kicks downwards.
The chart is the total energy of the falling arm. With your fix it should be flat.
