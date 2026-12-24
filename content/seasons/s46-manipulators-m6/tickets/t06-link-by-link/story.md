**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-606: Shoulder torque ignores where the forearm hangs

Two links by hand was fine. For six joints the formulas run to pages, so nobody writes them out. There's a recipe that works for any arm: walk out along the links and work out how each one moves, then walk back in and add up what each joint has to carry.
`dyn/newton_euler.py` does that, and it's nearly right. The elbow of the 3-joint arm is correct to the last digit. The shoulder holds the level arm with 5.7 N m where 10.4 are needed.
Something gets lost on the way back in. The force from the forearm arrives at the shoulder, but the code forgets that it arrives at the far end of the upper arm.
The tests check your version against the formulas from tickets 1 to 5, so you can trust it once they pass.
