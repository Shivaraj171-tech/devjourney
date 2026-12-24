**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-806: "Safe" grasp lets go at the first bump

So far we knew the load. On the floor we don't. Somebody bumps the box, the arm brakes, a flap catches on something. A good grasp can answer a push or a turn from any side.
`grasp/closure.py` should tell us which grasps can. For three fingers pressing on the lid of a box it says yes, all fine. The arm went up and the box stayed on the table.
Byte's argument sounds clever: the wrenches of the three fingers have rank 3, so they can make up every wrench there is. The rank is right. The conclusion isn't.
The chart shows five grasps. Your verdict is 1 or 0. The other line is the best answer to the worst push, and below zero means that nobody can answer it.
