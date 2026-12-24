**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1108: At 25 % it swings past the goal

The first run on the real arm is always slow, with a hand on the red button. `slow()` in `real/slower.py` stretches a move to 25 % of its speed.
At 100 % the move is perfect. At 25 % the arm shoots past every point and comes back. The slower we go, the wilder it gets.
Slower should be tamer. What did we stretch, and what did we forget?
