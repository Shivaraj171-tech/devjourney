**From:** Rosa (Robotics Engineer)
**Ticket:** MTH-102: Grabby refuses boxes it can touch

Rosa. The reach check asks `distance()` in `basics/length.py` how far a box is from the shoulder. The arm reaches 0.9 m.
Box #71 is 0.6 m across and 0.8 m up. That is 1 m away, and Grabby said 1.4 and refused it. Fine, it is too far anyway.
Box #72 is 0.5 m across and 0.5 m up. That is 0.707 m, well inside. Grabby said 1.0 and refused that too.
