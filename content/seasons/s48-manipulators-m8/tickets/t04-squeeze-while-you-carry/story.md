**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-804: Fingers told to carry a box without touching it

The box is lopsided and we take it round a corner, so the load on the fingers keeps changing. `grasp/internal.py` works out the force for each finger.
The sums are perfect. Forces and load add up to zero to the last digit. But look at the numbers: at the start, finger 1 is asked to drag upwards with 1.9 N and to press with 0 N. A finger that doesn't press can't drag. A step later it is even asked to pull.
Whoever wrote this solved the equations and forgot the friction.
The arrows in the 3D view are the forces your code asks for. The chart compares finger 2's push with the push it needs against slipping.
