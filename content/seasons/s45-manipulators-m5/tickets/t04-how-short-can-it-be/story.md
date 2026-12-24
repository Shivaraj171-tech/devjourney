**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-504: Tote to belt trips the drives

So far somebody typed in T by hand. The line wants the shortest T the motors can do, worked out per move. `traj/duration.py` takes the distance, the speed limit and the acceleration limit, and returns the duration.
Byte's version is optimistic. Tote to belt is 2.4 rad on the base, the limit is 2 rad/s, and it says 1.2 seconds. The base drive tripped halfway across. Then I tried a tiny 0.1 rad correction and it asked for 14 times the acceleration the motor has.
The chart shows how much of each limit the move uses. The best move just touches 1 and never goes over it.
