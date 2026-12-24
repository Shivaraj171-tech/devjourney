**From:** Orbit Orders alerts (packing floor, paging: you)
**Ticket:** INC-609: Night shift blocked, released arm swings 28 cm too high

INC-609 P1. Packing line STOPPED by the clearance check.
The nightly brake test runs in simulation: let the arm go, motors off, see how far it swings. Tonight the simulated arm climbed 28 cm above the height it was released from.
Cell 2 was not cleared for the night shift.
Last change: `dyn/simulate.py`, "update joints and speeds together from the same state, cleaner".
Logs: in the Logs panel.

**From:** Maya (Tech Lead)

Let go of a swing and it never comes back higher than you let it go. So the physics in `acceleration` could be wrong, or the stepping is. Rosa checked the physics against the bench on Friday.
Look at the energy lines in the log, and at what happens with the smaller step.
Fix the stepping. Please don't "fix" it by shrinking dt: the nightly run has forty of these to do. The thin line in the 3D view is the release height.
