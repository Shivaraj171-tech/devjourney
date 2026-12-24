**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1101: The screen shows another arm

The real arm is here. It reports its joints a few hundred times a second, and `in_order()` in `real/state.py` hands them to our code.
The arm stands with its elbow bent. On our screen its base is turned instead, and the elbow is straight.
Nothing is broken. I moved the elbow by hand and the first number changed. Isn't the first one the base?
