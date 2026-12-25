**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1502: It should move without moving

With a joint to spare, the elbows can move while the hand stays where it is. That is the whole point of the thing.
`quiet()` in `spare/quiet.py` should give the joint speeds for that. I put a cup under the hand and tried it. The elbows walked. So did the cup, 20 cm.
It's a cross product. I did it twice on paper. Same answer both times.
