**From:** Orbit Orders alerts (packing floor, paging: you)
**Ticket:** INC-709: Cell 3 stopped, elbow vibrating

INC-709 P1. The vibration guard stopped cell 3.
The elbow of the three-joint arm rattles as soon as the arm is switched on. Its motor goes from full torque one way to full torque the other way, many times a second.
Last change: `ctrl/tune.py`, "same gains for every joint, simpler".
Logs: in the Logs panel.

**From:** Maya (Tech Lead)

The same code ran clean on Rosa's bench simulator all afternoon. The log says that the bench runs its loop every 1 ms and the cell every 4 ms. So slower ticks bring it out, but the tick has been 4 ms in that cell for a year, and we can't change it tonight.
Look at which joint shakes and which don't, and what is different about it.
Please don't just turn the gains down for the whole arm. It has to be on its pose in 0.8 s. The chart shows the elbow motor's torque.
