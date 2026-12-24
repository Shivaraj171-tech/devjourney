**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1103: File against table

You worked out where the hand is from a DH table in Module 2. `hand()` in `real/chain.py` does it from the robot file. Both describe the same arm, so both must give the same place.
At all zeros they agree to the last digit. Bend the elbow and they're half a metre apart.
I trust the table. It passed the tests on the real arm.
