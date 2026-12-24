**From:** Rosa (Robotics Engineer)
**Ticket:** FEAT-306: Tidy up the packing reports

Week one live: 3,112 jobs packed. None lost at the night restart.
One thing is off. On foam-padded jobs the gripper hangs a little low. Grabby's screen says the wrist is holding 2700 g, but we tell the arm's controller 2400 g, so the motors push up too weakly. On the first busy night we copy-pasted the payload maths into `grabby/reports.py` three times, and one copy forgot the foam.
Write `payload_weight` once and make all three messages use it, so the next change to the maths happens in one place. Same behaviour, better shape.
One more thing. Classes, JSON, team tests, a security review and a Friday rush in one month. Your title in the system says **Junior Developer** now. I changed it this morning.
