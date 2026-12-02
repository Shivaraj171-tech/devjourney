**From:** Rosa (Robotics Engineer)
**Ticket:** FEAT-306: Tidy up the packing reports

Week one live: 3,112 jobs packed. None lost at the night restart.
The van drivers have one complaint. For foam-padded jobs, Grabby's screen says 2700 g and the driver's text says 2400 g. On the first busy night we copy-pasted the trip-weight maths into `grabby/reports.py` three times, and one copy forgot the foam.
Write `trip_weight` once and make all three messages use it, so the next change to the maths happens in one place. Same behaviour, better shape.
One more thing. Classes, JSON, team tests, a security review and a Friday rush in one month. Your title in the system says **Junior Developer** now. I changed it this morning.
