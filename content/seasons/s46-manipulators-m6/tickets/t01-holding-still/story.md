**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-601: The arm sags when we tell it to hold

Module 5 planned moves as if the motors do whatever they're told. On Monday I asked the upright two-link arm to stand still, stretched out level, and it sank to the table. The motors were on. They just weren't pushing hard enough.
Holding a pose takes torque, and `dyn/gravity.py` is supposed to say how much. For the level arm it asks the shoulder for 7.8 N m. My torque wrench says a bit over 15.
The elbow is odd too. With the upper arm pointing straight up and the forearm level, the code thinks the elbow has nothing to do.
In the 3D view the arrows are the weights of the two links. The chart compares your shoulder torque with one measured from the energy it takes to lift the arm.
