**From:** Rosa (Robotics Engineer)
**Ticket:** MTH-104: The elbow angle crashes on real arms

Rosa. `angle_between()` in `basics/dot.py` tells the elbow monitor the angle between two arrows. Byte tried it on arrows of length 1 and it was perfect.
Our real links are 0.5 m and 0.4 m. For two links in one line it says 78°, and that should be 0°. In millimetres it stops with a math domain error.
The dot product is right. What happens to it afterwards is not.
