**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1104: The arm stopped by itself, with a bang

Before a move goes to the arm, `problem()` in `real/limits.py` compares it with the limits in the robot file. It said this one was fine. The arm didn't think so and stopped hard.
The log has one pose every tenth of a second. Between two of them the shoulder was supposed to turn by more than a radian.
And it rejects a slow, wide swing that would be harmless.
