import math

from lab import viz

from grasp.approach import tool_pose
from grasp.pick import ORDER, grip_command, next_phase
from grasp.squeeze import G, squeeze_needed
from ik.pose_newton import newton_pose
from kin.ur5e import ur5e_frames
from traj.quintic import quintic_timing

MASS, MU, DT = 0.8, 0.5, 0.005
PICK, PLACE = (-0.45, -0.25), (-0.45, 0.2)
HIGH, LOW, YAW = 0.35, 0.15, math.pi / 2
SECONDS = {"down": 0.6, "close": 0.0, "lift": 0.5, "carry": 1.0, "lower": 0.6, "open": 0.0, "away": 0.6}
NEEDED = squeeze_needed(MASS, MU, a_up=4.7, margin=1.2)
LAG = 0.3   # s: the fingers' force creeps up to the command
PAD = 0.02   # m: slide further than this and the box is out of the fingers
_run = {}


def spot(phase):
    """Where the gripper is at the end of a phase."""
    x, y = PICK if phase in ("down", "close", "lift") else PLACE
    return [x, y, LOW if phase in ("down", "close", "lower", "open") else HIGH]


def shift(command=grip_command):
    """One pick: [(t, phase, gripper, box, force)]. The box is [x, y, z of its middle]."""
    phase, since, here, start = "down", 0.0, [*PICK, HIGH], [*PICK, HIGH]
    box, vz, force, t, out, dropped = [*PICK, LOW], 0.0, 0.0, 0.0, [], False
    slid, old_v = 0.0, 0.0
    while t < 8.0:
        T = SECONDS[phase]
        s = quintic_timing(since, T)[0] if T else 1.0
        new = [a + s * (b - a) for a, b in zip(start, spot(phase))]
        speed = (new[2] - here[2]) / DT
        want = (speed - vz) / DT + G
        grip = 2 * MU * force / MASS
        touching = force > 0 and not dropped
        vz += DT * (max(-grip, min(grip, want)) - G) if touching else -DT * G
        z = box[2] + DT * vz
        if z <= LOW:  # the table
            z, vz = LOW, 0.0
        box = [new[0], new[1], z] if touching else [box[0], box[1], z]
        if touching and phase != "open" and abs(new[2] - z) > PAD:
            dropped = True
        here = new
        force += DT / LAG * (command(phase, NEEDED) - force)
        out.append((t, phase, here, box, force))
        after = next_phase(phase, since >= T, force, NEEDED)
        if after != phase:
            phase, since, start = after, 0.0, list(here)
        elif phase == ORDER[-1] and since >= T:
            break
        else:
            since += DT
        t += DT
    return out


def done():
    if "log" not in _run:
        _run["log"] = shift()
    return _run["log"]


def test_draw_the_pick():
    log = done()[::12]
    q, frames = [0.0, -1.56, 2.06, -2.07, -1.57, 0.0], []
    for _, _, p, _, _ in log:
        q, _, _ = newton_pose(tool_pose(p, YAW), q, 20)
        frames.append(ur5e_frames(q)[1:])
    viz.arm3d(frames, local=False, axes=False, name="pick", scale=0.06, target=[*PLACE, LOW], points=[(*PICK, LOW, "belt")],
              labels=["base", "1", "2", "3", "4", "5", "gripper"],
              arrows=[[{"start": b, "vec": [0.0, 0.0, -0.1], "label": "box"}] for _, _, _, b, _ in log],
              title="From the belt to the tray", caption="The arrow is the weight of the box. It starts where the box is.")
    t = [row[0] for row in log]
    viz.chart("Height", t, [p[2] for _, _, p, _, _ in log], label="gripper", x_label="time (s)", y_label="m")
    viz.chart("Height", t, [b[2] for _, _, _, b, _ in log], label="box")
    viz.chart("Finger force", t, [f for *_, f in log], label="each finger (N)", x_label="time (s)", y_label="N", hline=NEEDED)
    assert log


def test_the_order_of_things():
    seen = []
    for _, phase, *_ in done():
        if phase not in seen:
            seen.append(phase)
    assert seen == ORDER, f"every phase once and in order, got {seen}"


def test_waits_for_the_fingers():
    assert next_phase("close", True, 0.4 * NEEDED, NEEDED) == "close", f"the fingers press with {0.4 * NEEDED:.1f} N and the box takes {NEEDED:.1f} N: not yet"
    assert next_phase("close", True, NEEDED, NEEDED) == "lift", "now the grip is strong enough"


def test_enough_force_when_the_lift_starts():
    t, _, _, _, force = next(row for row in done() if row[1] == "lift")
    assert force >= NEEDED * 0.999, f"the lift starts at t = {t:.2f} s with {force:.1f} N per finger. The box takes {NEEDED:.1f} N"


def test_a_slow_gripper_works_too():
    log = shift(lambda phase, needed: 0.75 * grip_command(phase, needed))  # low air pressure: slower to get there
    assert math.dist(log[-1][3], [*PLACE, LOW]) < 0.005, "with less air pressure the box doesn't reach the tray"


def test_the_box_is_in_the_tray():
    box = done()[-1][3]
    assert math.dist(box, [*PLACE, LOW]) < 0.005, f"the box ends {100 * math.dist(box, [*PLACE, LOW]):.0f} cm from its place in the tray"
