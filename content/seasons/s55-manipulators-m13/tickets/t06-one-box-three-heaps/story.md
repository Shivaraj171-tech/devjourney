**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1306: One long box, three parts

Clean cloud, no table, nothing in the air. Now I want to know how many things there are.
`heaps()` in `cloud/heaps.py` puts points into one heap when they are close enough. Three small parts: three heaps. A 30 cm box: a whole row of heaps, and the arm tries to pick up the box piece by piece.
A bigger gap isn't an answer. The small parts lie 3 cm apart.
