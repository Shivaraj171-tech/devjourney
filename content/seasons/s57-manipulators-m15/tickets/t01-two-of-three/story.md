**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1501: Two joints race, the third one sleeps

New arm on table 3. Three joints, and the hand only needs x and y. One joint to spare.
`least()` in `spare/least.py` turns a hand speed into joint speeds. It holds joint 3 still and works out the other two. That's fine until the first elbow is nearly straight. Then joint 1 and 2 race against each other, more than twice as fast as needed, and joint 3 does nothing.
What did I buy a third motor for?
