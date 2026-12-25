**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1403: A push that nobody gave

Arm 1 stops when the force goes above 40 N. Last night it stopped eleven times. Nobody near it.
I went through the log. Every time, a single reading of 300 or more. The ones before and after: 2 N. The cable at the wrist has a loose shield. New one comes on Monday.
`calm()` in `near/spikes.py` averages five readings. That turns one bad reading into five.
