"""Know when the arm's reports have stopped."""

MAX_AGE = 0.1  # seconds
AHEAD = 0.01  # clocks may disagree by this much, seconds


class Watch:
    """Holds the newest JointState and says whether it can still be trusted."""

    def __init__(self):
        self.state = None

    def heard(self, message):
        """A message has arrived. Late ones may come after newer ones."""
        if self.state is None or message.stamp > self.state.stamp:
            self.state = message

    def fresh(self, now):
        """True when the state is at most MAX_AGE old and not from the future."""
        if self.state is None:
            return False
        return -AHEAD <= now - self.state.stamp <= MAX_AGE
