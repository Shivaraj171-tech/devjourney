**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-705: Shoots past the shelf with a box in hand

Gravity compensation knows the arm. It doesn't know the 1 kg box in the gripper, so with a box the arm hangs low again. The usual medicine is an integral term: add up the error over time, and let the sum push.
It does end on the goal, so far so good. But on the big lift, from low to high, the shoulder shoots 0.57 rad past its goal before it comes back. That is more than 30 degrees, with a box in hand and a shelf above it.
On small moves there is hardly any of this. And during the big lift the shoulder motor runs at its limit of 30 N m for a while. I think that's connected.
The chart shows the shoulder angle, with a line at the goal.
