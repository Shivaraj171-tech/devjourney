from lab import viz

from real.msgs import JointState
from real.watch import Watch


def at(stamp, angle=0.0):
    return JointState(stamp, ["elbow_joint"], [angle])


def test_just_heard():
    w = Watch()
    w.heard(at(10.0))
    assert w.fresh(10.02), "20 ms old is fresh"


def test_nothing_heard_yet():
    assert not Watch().fresh(0.0), "before the first message there is nothing to trust"


def test_from_the_future():
    w = Watch()
    w.heard(at(10.0))
    assert w.fresh(9.995), "5 ms ahead is within what clocks do"
    assert not w.fresh(3.0), "7 s ahead means the clocks disagree"


def test_a_late_message():
    w = Watch()
    w.heard(at(10.00, 1.0))
    w.heard(at(9.98, 0.9))
    assert w.state.stamp == 10.0, "an older message must not replace a newer one"
    w.heard(at(10.01, 1.1))
    assert w.state.stamp == 10.01, "a newer one must"


def test_the_loose_cable():
    w, times, age, moving = Watch(), [], [], []
    for k in range(200):
        now = k * 0.02
        if not 1.0 < now < 3.0:
            w.heard(at(now))
        times.append(now)
        age.append(now - w.state.stamp)
        moving.append(1.0 if w.fresh(now) else 0.0)
    viz.chart("cable", times, age, label="age of the last message (s)", x_label="s", title="The cable is out from 1 s to 3 s")
    viz.chart("cable", times, moving, label="1: your code goes on, 0: it stops")
    assert moving[40] == 1.0, "with the cable in, it should go on"
    assert sum(moving[60:145]) == 0, "with the cable out, your code went on steering"
    assert moving[-1] == 1.0, "with the cable back, it may go on"
