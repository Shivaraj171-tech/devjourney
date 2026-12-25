**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1201: The copy that doesn't stop at the box

I'm tired of writing a program for every new box. So I took the arm by the hand, led it to the box and let it record.
`pairs()` in `learn/pairs.py` cuts the recording into examples: what the camera saw, and the step I took. A simple copy looks up the example that fits best and does the same.
It gets to the box well enough. Then it keeps going and pushes the box off the table. I certainly didn't show it that.
