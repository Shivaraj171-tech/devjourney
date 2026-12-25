**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1303: One cell counts double

A real depth camera gives 300,000 points, 30 times per second. The arm's computer needs two seconds for one cloud. So `thin()` in `cloud/thin.py` puts a grid over the scene and keeps one point per cell.
I laid a ruler under the camera. It has a mark every millimetre, and I asked for one point per centimetre. That works everywhere except in the middle of the picture, where a gap of 1.5 cm shows up on both sides of zero.
The middle is where I put the parts.
