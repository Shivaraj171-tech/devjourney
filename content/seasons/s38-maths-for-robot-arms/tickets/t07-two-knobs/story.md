**From:** Rosa (Robotics Engineer)
**Ticket:** MTH-107: Predict the hand's move from two joints

Rosa. Before Grabby moves, the screen should say how far the hand will rise. The height depends on two joints at once, so one slope isn't enough.
`slopes()` in `basics/nudge.py` is empty. It should return two numbers, how fast the height grows with each joint while the other one stays still.
`predict_rise()` is empty too. It turns those two slopes and two small turns into one rise. This is the idea that Module 3 calls the Jacobian.
