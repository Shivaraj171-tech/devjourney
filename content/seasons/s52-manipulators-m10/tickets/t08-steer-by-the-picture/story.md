**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1008: It runs away from the box

Look once, work out the place, go there. That's what we do, and every small error ends up in the grip. So now the arm keeps looking while it moves, and steers until the box is in the middle of the picture.
`speed()` in `see/servo.py` turns the box's pixel into a speed for the camera.
The first run was short. The box slid out of the picture and the arm went to the other end of the table.
