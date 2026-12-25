**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1203: Four centimetres too far

The camera sees the middle of the box. I always stop 4 cm before it, because the fingers need the room to close.
To save memory I put a straight line through my examples, `fit()` in `learn/line.py`. The line gets the slope nearly right and misses the point. The hand drives its fingers right into the box.
Before I give up on lines, please look at how this one is fitted.
