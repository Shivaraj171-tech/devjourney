**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-903: The move was checked and still hit

`move_is_free()` in `plan/edge.py` takes a move and looks at the arm in a few places along the way. It said free. The arm swept through a post at 0.4 m/s and bent the bracket.
I played it back. In all five places it looked at, the arm really was free. The post stood between the second and the third.
Short moves are fine. Long ones worry me.
