**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1107: It only ever does the last move

Three moves, one after the other: above the box, down to it, back up. `run_all()` in `real/run.py` sends them and reports "done".
The arm twitches twice and then goes straight to the last pose. The first two moves never happened.
The controller says yes to all three. I think we take the yes for something it isn't.
