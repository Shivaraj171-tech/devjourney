**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1305: Points that hang in the air

I took the table out of the cloud. Left over: one box, one small screw at the edge of the table, and a handful of points in the air beside the box. The arm drives around those as if they were a wall.
Sam wrote `drop_strays()` in `cloud/strays.py` against that. It throws away what is far from the middle of the cloud. The points in the air are still there. The screw is gone.
