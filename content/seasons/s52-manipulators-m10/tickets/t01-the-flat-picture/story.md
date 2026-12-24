**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1001: The overlay doesn't sit on the boxes

Cell 4 has a camera, and the screen draws a cross where each box should be in the picture. `to_pixel()` in `see/project.py` works that out from the box's place in front of the camera.
For boxes exactly 1 m away the cross is spot on. For all the others it isn't. A box at 2 m gets a cross far outside its corner.
Get this right first. Everything a camera tells us goes through these two lines.
