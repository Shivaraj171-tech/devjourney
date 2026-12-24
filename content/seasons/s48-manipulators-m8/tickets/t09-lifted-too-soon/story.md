**From:** Orbit Orders alerts (packing floor, paging: you)
**Ticket:** INC-809: Empty trays from cell 1, boxes still on the belt

INC-809 P1. 212 trays left cell 1 without a box tonight.
The arm goes down, closes, lifts, carries, lowers and opens, in perfect order. The boxes are still on the belt.
Last change: `grasp/pick.py`, "no dead time after close, faster cycle".
Logs: in the Logs panel.

**From:** Maya (Tech Lead)

Everything you built is in this one move: the pose, the squeeze, the plan, the joint angles. All of it is right. The squeeze is worked out for the fast lift, and the fingers do get there. Look at the log to see when.
There used to be a fixed wait of half a second after closing. It worked until somebody changed the air pressure, so please don't put that back.
The charts show the height of gripper and box, and the finger force, with a line at what the box needs.
