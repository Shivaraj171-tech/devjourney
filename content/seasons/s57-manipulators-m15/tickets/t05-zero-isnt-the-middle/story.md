**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1505: Straight into the stop

First real wish: keep every joint away from its stops. `to_middle()` in `spare/middle.py` pulls each joint towards zero, and I thought zero was a nice place to be.
Joint 1 goes from -170 to 170 degrees. Joint 2 as well. Joint 3 has a cable and only goes from 20 to 150.
It pulled joint 3 straight into the stop at 20 degrees. You could hear it.
