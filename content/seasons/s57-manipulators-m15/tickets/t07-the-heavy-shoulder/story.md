**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1507: Spare the shoulder

Joint 1 carries the whole arm. When it turns, the lights go dim. Joint 3 weighs next to nothing.
So I added weights to the least motion: joint 1 costs 10, the others 1. `least_weighted()` in `spare/weights.py`. Now joint 1 turns more than twice as fast as before.
I turned the cost up to 100. Joint 1 did nearly all of it.
