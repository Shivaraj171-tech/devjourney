"""A table that an arm shares with a person. Read only. Metres and seconds."""
import random

DT = 0.02      # one scan, one decision
WALK = 1.6     # how fast the person may walk
REACT = 0.1    # from the scan to the brakes
BRAKES = 3.0   # how fast the arm loses speed, in m/s²
EXTRA = 0.25   # for the scanner's noise and an outstretched hand
TOP = 1.0      # the arm's highest speed
PATH = 12.0    # the way the arm has to go for its work


def visitor(t):
    """How far away the person is: they come close twice, and stay for a while."""
    for start, near, stay in ((3.0, 0.5, 2.0), (10.0, 0.9, 3.0)):
        way = (3.0 - near) / 1.4
        if start <= t < start + way:
            return 3.0 - 1.4 * (t - start)
        if start + way <= t < start + way + stay:
            return near
        if start + way + stay <= t < start + 2 * way + stay:
            return near + 1.4 * (t - start - way - stay)
    return 3.0


class Cell:
    def __init__(self, person=visitor, seed=1, blind=(0.0, 0.0)):
        self.person, self.blind = person, blind
        self.time, self.way, self.speed = 0.0, 0.0, 0.0
        self.log = []  # (time, true distance, arm speed)
        self._rng = random.Random(seed)

    def scan(self):
        """The distance to the person, or None."""
        chance = self._rng.random()
        if self.blind[0] <= self.time < self.blind[1] or chance < 0.05:
            return None
        if chance < 0.08:
            return 4.0
        if chance < 0.10:
            return 0.05
        return max(0.0, self.person(self.time) + self._rng.gauss(0, 0.02))

    def go(self, speed):
        """Aim for this speed for one tick."""
        speed = min(max(0.0, float(speed)), TOP)
        change = BRAKES * DT
        self.speed += min(max(speed - self.speed, -change), change)
        self.way += self.speed * DT
        self.time += DT
        self.log.append((self.time, self.person(self.time), self.speed))

    def done(self):
        return self.way >= PATH
