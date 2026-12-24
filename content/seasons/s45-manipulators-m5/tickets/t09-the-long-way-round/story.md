**From:** Orbit Orders alerts (packing floor, paging: you)
**Ticket:** INC-509: Grabby-6 spun a full turn at belt 4

INC-509 P1. Packing line STOPPED by the light curtain.
Belt 4, far side of Grabby-6. Straight 35 cm line, flange at working height.
Halfway along, joint 1 left the line and turned almost a full circle the other way. Nobody was inside the fence.
Every IK solution was correct to a micrometre.
Last change: `traj/stream.py`, "keep all angles between -180 and 180 so the logs are easier to read".
Logs: in the Logs panel.

**From:** Maya (Tech Lead)

Belts 1 to 3 have run on this code since noon without a problem, so don't tell me it's the solver. Something about belt 4 is different.
Fix the stream so the joints carry on smoothly, and make sure they stay inside their ±360° range. The 3D view plays the set-points the motors would get from YOUR code.
