**From:** Rosa (Robotics Engineer)
**Ticket:** MTH-101: The elbow marker floats away from the elbow

Rosa. The screen draws a dot on Grabby's elbow. `end_of()` in `basics/shadows.py` works out where that is, from the upper arm's length and its angle.
With the arm straight out, at 0°, the dot sits straight above the shoulder. At 45° it is right. At 90° it lies on the table.
Every other sum on this floor starts from this one, so fix it first.
