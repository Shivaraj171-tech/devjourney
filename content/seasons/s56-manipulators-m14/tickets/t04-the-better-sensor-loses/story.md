**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1404: Two sensors, worse than one

Distance to the box, measured twice. The laser is good to 2 mm, the ultrasound to 10 mm. I thought two sensors must be better than one.
`blend()` in `near/blend.py` takes the middle of both. Result: 5 mm. The laser alone was at 2.
Sam says I should unplug the ultrasound. I paid for it.
