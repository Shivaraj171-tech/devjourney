**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-909: Planned free, driven into a post

Last night, cell 3. The plan was free, I checked it myself, move by move. The arm still took the post with it.
The recording shows why. Our arm doesn't stop at a corner of the plan. `smooth.py` rounds the corner off so that the motors keep turning. The arm never drove the way we had checked.
There is a check in `smooth_way()` for exactly that. Find out what it looks at.
