**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-908: Free on paper, scratched in the cell

Every plan passes `move_is_free`. Two posts have fresh paint missing.
The plan passes a post with 3 mm to spare. The arm doesn't follow a plan to 3 mm, and when somebody hits stop it needs a moment. So `margin()` in `plan/margin.py` works out how much air to leave, and `inflate()` draws every post that much bigger.
At low speed it's fine. At 1 m/s the arm still slides into the post after a stop.
