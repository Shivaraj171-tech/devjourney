**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1106: Somebody tripped over the cable

The network cable came loose for two seconds. The arm kept moving, and our program kept steering by the last pose it had heard. To the program the arm stood still.
Every message carries the time it was measured. `Watch` in `real/watch.py` should use it. `heard()` takes a message and `fresh()` says whether we may still trust it.
Right now `fresh()` always says yes.
