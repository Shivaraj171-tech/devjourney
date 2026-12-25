**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1504: A little further off every lap

The hand draws a circle, lap after lap. First lap: good. After twenty laps the pen is 3 cm outside the line, and the lines lie next to each other like on a record.
`speed_for()` in `spare/follow.py` gives the hand the speed of the plan. Exactly that speed. The arm obeys. I checked.
So everybody does what they're told, and the circle grows.
