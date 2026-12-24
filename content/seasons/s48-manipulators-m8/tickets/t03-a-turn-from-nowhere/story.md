**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-803: Balance check rejects every box that isn't at the base

Before the arm lifts anything, we want to know whether the fingers and the weight balance: no push left over, no turn left over. `grasp/wrench.py` adds it all up.
For a box right at the arm's base it works. For the same box and the same fingers 40 cm further out, it says that 1.57 N m are left over and the box will spin. At 80 cm it's twice that. I held a real one at 80 cm. It doesn't spin.
A grasp doesn't get worse because the box stands further away.
The chart shows the left-over moment while the same grasp is carried outwards. "Measured" comes from turning the box by a hair and counting the work.
