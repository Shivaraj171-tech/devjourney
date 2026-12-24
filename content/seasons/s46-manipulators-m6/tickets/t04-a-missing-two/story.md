**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-604: Torque error, only when both joints move

Turn the shoulder at a constant speed with the elbow bent. Nothing accelerates in joint terms, and still the forearm wants to fly outwards and the elbow motor has to hold it in. Moving costs torque even without accelerating.
`dyn/coriolis2.py` computes those torques. Shoulder alone: right. Elbow alone: right. Both together: the shoulder's number is off, and I lost an hour because the two single-joint tests are green.
Somewhere a term counts once that should count twice. Careful with the fix, please. The controllers we build next will use the matrix C itself and not only the torque, so C has to be the proper one from the docstring.
The chart shows the shoulder's torque while both joints run at constant speed.
