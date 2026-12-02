**From:** Rosa (Robotics Engineer)
**Ticket:** RPB-103: The safety stop misses the line itself

There is yellow tape on the bench 200 mm from Grabby's gripper. The rule is simple: if anything is **200 mm or closer**, the arm stops.

Today I held my hand on the tape, exactly 200 mm away, to test it. Grabby kept moving. At 199 mm it stopped, so the stop works, just one millimetre late.

The decision is made by `must_stop` in `grabby/safety.py`. A safety rule that is nearly right is not good enough. Can you make it stop on the line too?
