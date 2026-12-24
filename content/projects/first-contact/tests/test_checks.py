"""Checks for the first contact project."""

import math

import robot
import talk
from lab import viz

ARM = """<robot name="crane">
  <joint name="turret" type="revolute">
    <origin xyz="0 0 0.3"/><axis xyz="0 0 1"/>
    <limit lower="-3" upper="3" velocity="1.5" effort="40"/>
  </joint>
  <joint name="boom" type="revolute">
    <origin rpy="1.5707963267948966 0 0"/><axis xyz="0 0 1"/>
    <limit lower="-0.2" upper="2.6" velocity="1.0" effort="40"/>
  </joint>
  <joint name="arm" type="revolute">
    <origin xyz="0.4 0 0"/><axis xyz="0 0 1"/>
    <limit lower="-2.5" upper="2.5" velocity="2.0" effort="20"/>
  </joint>
  <joint name="hand" type="revolute">
    <origin xyz="0.35 0 0"/>
    <limit lower="-3" upper="3" velocity="3.0" effort="5"/>
  </joint>
  <joint name="cover" type="fixed"><origin xyz="0 0 1"/></joint>
</robot>"""
LIMITS = {"turret": (-3, 3, 1.5), "boom": (-0.2, 2.6, 1.0), "arm": (-2.5, 2.5, 2.0), "hand": (-3, 3, 3.0)}
START = {"turret": 0.0, "boom": 1.2, "arm": -1.0, "hand": 0.0}
A = {"turret": 0.8, "boom": 0.6, "arm": -0.4, "hand": 1.0}
B = {"turret": -0.5, "boom": 1.5, "arm": -1.8, "hand": 0.0}


def need(name):
    """The learner's function, or a clear message while it isn't written yet."""
    found = getattr(talk, name, None)
    assert found is not None, f"Not written yet: {name}"
    return found


def state(angles, stamp=0.0):
    names = sorted(angles)
    return robot.JointState(stamp, names, [angles[n] for n in names])


def where(q):
    """The hand of this arm by plain trigonometry."""
    out = 0.4 * math.cos(q["boom"]) + 0.35 * math.cos(q["boom"] + q["arm"])
    up = 0.3 + 0.4 * math.sin(q["boom"]) + 0.35 * math.sin(q["boom"] + q["arm"])
    return out * math.cos(q["turret"]), out * math.sin(q["turret"]), up


def test_read_finds_the_moving_joints():
    got = need("read")(ARM)
    assert got is not None and [j["name"] for j in got] == ["turret", "boom", "arm", "hand"], f"the cover is fixed, the other four move, got {got!r}"
    assert (got[1]["lower"], got[1]["upper"], got[1]["velocity"]) == (-0.2, 2.6, 1.0)


def test_read_fills_in_defaults():
    got = need("read")(ARM)
    assert got[1]["xyz"] == [0, 0, 0] and got[2]["rpy"] == [0, 0, 0], "what is left out of an origin is zero"
    assert got[3]["axis"] == [1, 0, 0], "a joint without an axis tag turns about x"


def test_hand_at_zero():
    hand = need("hand")
    got = hand(need("read")(ARM), state(dict.fromkeys(START, 0.0)))
    assert math.dist(got, (0.75, 0, 0.3)) < 1e-6, f"stretched out, the hand is at (0.75, 0, 0.3), got {got}"


def test_hand_with_bent_joints():
    hand = need("hand")
    joints = need("read")(ARM)
    for q in (START, A, B):
        got = hand(joints, state(q))
        assert math.dist(got, where(q)) < 1e-6, f"at {q} the hand is at {[round(x, 3) for x in where(q)]}, got {[round(x, 3) for x in got]}"


def test_plan_starts_where_the_arm_is():
    plan = need("plan")
    m = plan(need("read")(ARM), state(START), A, 50)
    assert m, f"this move is possible, got {m!r}"
    first, last = (dict(zip(m.joint_names, p.positions)) for p in (m.points[0], m.points[-1]))
    assert all(abs(first[n] - START[n]) < 1e-9 for n in START), f"the first point should be the pose in the message, got {first}"
    assert all(abs(last[n] - A[n]) < 1e-9 for n in A), f"the last point should be the goal, got {last}"
    assert plan(need("read")(ARM), state(START), {**A, "boom": 2.7}, 50) is None, "the boom ends at 2.6, so 2.7 should give None"


def test_plan_keeps_the_speed():
    plan = need("plan")
    for percent in (100, 25):
        m = plan(need("read")(ARM), state(START), A, percent)
        assert m, f"this move is possible, got {m!r}"
        worst = 0.0
        for a, b in zip(m.points, m.points[1:]):
            for k in range(101):
                t = a.time_from_start + k / 100 * (b.time_from_start - a.time_from_start)
                worst = max(worst, *(abs(v) / LIMITS[n][2] * 100 for n, (_, v) in zip(m.joint_names, robot.cubic(a, b, t))))
        assert worst <= percent * 1.001, f"at {percent} % the fastest joint reaches {worst:.0f} % of its limit"
        assert worst >= percent * 0.6, f"at {percent} % the fastest joint only reaches {worst:.0f} % of its limit, that is slower than it has to be"


def test_run_all_goals():
    run = need("run")
    d = robot.Driver(LIMITS, START)
    got = run(ARM, d, [A, B, START], 60)
    viz.chart("joints", [k * d.TICK for k in range(len(d.log))], [q["turret"] for q in d.log], label="turret", x_label="s", y_label="rad", title="Three moves, one after the other")
    viz.chart("joints", [k * d.TICK for k in range(len(d.log))], [q["boom"] for q in d.log], label="boom")
    assert got == "done", f"got {got!r}, the driver says: {d.why}"
    assert [m["status"] for m in d.moves] == ["succeeded"] * 3, f"the moves ended as {[m['status'] for m in d.moves]}"


def test_run_stops_at_a_bad_goal():
    run = need("run")
    d = robot.Driver(LIMITS, START)
    got = run(ARM, d, [A, {**B, "arm": 2.6}, START], 60)
    assert got == "goal 2 out of range", f"got {got!r}"
    assert len(d.moves) == 1, "nothing should be sent after the goal that is out of range"

    class Stuck(robot.Driver):
        def _drive(self, move):
            super()._drive(move)
            if self.angle["turret"] > 0.5:
                move["status"], self.why = "aborted", "the turret is stuck"

    d = Stuck(LIMITS, START)
    got = run(ARM, d, [A, B], 60)
    assert got == "goal 1 aborted", f"the turret got stuck on the way to goal 1, got {got!r}"
    assert len(d.moves) == 1, "the second move must not start after the first one failed"


def test_run_notices_the_loose_cable():
    run = need("run")
    d = robot.Driver(LIMITS, START, cable_out=(0.5, 60))
    got = run(ARM, d, [A, B], 60)
    assert got == "no news", f"the cable comes loose after 0.5 s, got {got!r}"
    assert d.now() < 0.75, f"your program noticed after {d.now() - 0.5:.2f} s"
    assert d.moves[-1]["status"] != "active", "the arm is still moving, call cancel()"
