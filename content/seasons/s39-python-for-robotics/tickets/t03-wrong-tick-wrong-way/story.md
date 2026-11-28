**From:** Orbit Orders alerts (packing floor, paging: you)
**Ticket:** INC-391: Tracking alarm on cell 2 names the wrong tick

INC-391 P2. Packing cell 2.
Alarm sent "worst error -1.0 deg (joint BEHIND plan) at tick 7 (t=0.35s)".
Camera t=0.30s shoulder 4 deg PAST plan. Box #208 clipped the rim of tote 6.
Camera t=0.35s shoulder 1 deg past plan.
Last change: tracking report in `armlog/tracking.py`, new yesterday.
Logs: in the Logs panel.

**From:** Maya (Tech Lead)

Rosa spent an hour tuning out a lag the shoulder doesn't have. The report sent her to the wrong frame, and the wrong way. Fix it so it names the right tick, the right size and the right direction. The tests use cell 2's log.
