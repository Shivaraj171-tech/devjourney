from lab import viz

from real.run import run_all


class Controller:
    """Plays a controller with one joint that turns at 1 rad/s. One goal at a time."""

    def __init__(self, blocked_above=9.0):
        self.angle, self.goals, self.states, self.log, self.blocked = 0.0, [], [], [0.0], blocked_above

    def send(self, goal):
        if abs(goal) > 3.14:
            return None
        if self.states and self.states[-1] == "active":
            self.states[-1] = "aborted"  # a new goal replaces the old one
        self.goals.append(goal)
        self.states.append("active")
        return len(self.goals) - 1

    def status(self, goal_id):
        return self.states[goal_id]

    def wait(self):
        assert len(self.log) < 500, "50 seconds have passed and your code still waits"
        if self.states and self.states[-1] == "active":
            gap = self.goals[-1] - self.angle
            self.angle += max(-0.1, min(0.1, gap))
            if self.angle > self.blocked:
                self.states[-1] = "aborted"
            elif abs(self.goals[-1] - self.angle) < 1e-9:
                self.states[-1] = "succeeded"
        self.log.append(self.angle)


def test_one_goal():
    c = Controller()
    assert run_all([0.5], c) == "done"


def test_all_three_moves_happen():
    c = Controller()
    said = run_all([1.0, 0.2, 0.8], c)
    for _ in range(10):
        c.wait()
    viz.chart("angle", [k / 10 for k in range(len(c.log))], c.log, label="joint", hline=1.0, x_label="s", y_label="rad", title="The goals are 1.0, 0.2 and 0.8")
    assert c.states == ["succeeded"] * 3, f"your code said {said!r}, but the goals ended as {c.states}"
    assert abs(max(c.log) - 1.0) < 1e-9, "the joint never reached the first goal"


def test_a_rejected_goal_stops_the_rest():
    c = Controller()
    assert run_all([0.3, 5.0, 0.1], c) == "goal 2 rejected"
    assert len(c.goals) == 1, "nothing should be sent after a goal is rejected"


def test_an_aborted_goal_stops_the_rest():
    c = Controller(blocked_above=0.75)
    got = run_all([0.5, 1.0, 0.2], c)
    assert got == "goal 2 aborted", f"the arm hits something on the way to goal 2, got {got!r}"
    assert len(c.goals) == 2, "the third move must not start after the second one failed"
