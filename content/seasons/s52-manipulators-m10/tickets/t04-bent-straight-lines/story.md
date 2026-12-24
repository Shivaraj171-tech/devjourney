**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1004: Two millimetres in the middle, two centimetres in the corner

We bought a wide lens to see the whole table. Straight edges come out curved now, and the corners are off.
A lens like that pulls the outer pixels inwards. The maker gives one number for it, k1. `straighten()` in `see/lens.py` should undo it.
It helps, but the corners are still wrong. The formula goes the easy way round, from straight to bent, and we need the other way. Somebody solved it with a single guess.
