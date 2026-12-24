import math

from lab import viz

from kin.arm3_dh import arm3_frames
from traj.cubic import evaluate
from traj.quintic import quintic, quintic_timing, retarget
from vel.geometric import origin

Q0 = [-0.7, 0.3, 0.8]
OLD = [0.9, 0.7, -0.2]
NEW = [0.5, 0.2, 0.5]
T, T_CHANGE, T_NEW = 2.0, 0.6, 1.4


def old_move(t):
    s, sd, sdd = quintic_timing(t, T)
    return [(a + s * (b - a), sd * (b - a), sdd * (b - a)) for a, b in zip(Q0, OLD)]


def test_draw_the_box_that_moved():
    plan = retarget(old_move(T_CHANGE), NEW, T_NEW)
    frames, times, acc = [], [], []
    for k in range(61):
        t = (T_CHANGE + T_NEW) * k / 60
        joints = old_move(t) if t < T_CHANGE else plan(t - T_CHANGE)
        frames.append(arm3_frames([j[0] for j in joints])[1:])
        times.append(t)
        acc.append(joints[0][2])
    old_box, new_box = origin(arm3_frames(OLD)[-1]), origin(arm3_frames(NEW)[-1])
    viz.arm3d(frames, local=False, axes=True, name="retarget", target=new_box, points=[(*old_box, "old box position")], scale=0.08,
              labels=["base", "frame 1", "frame 2", "wrist"], title="The box moved, mid-reach",
              caption="The old move runs for 0.6 s, then YOUR quintic takes over and stops on the new target.")
    viz.chart("Joint 1 acceleration", times, acc, label="acceleration (rad/s²)", x_label="time (s)", y_label="rad/s²")
    assert frames


def test_rest_to_rest_matches_the_known_formula():
    c = quintic(0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0)
    want = [0, 0, 0, 10, -15, 6]
    assert max(abs(a - b) for a, b in zip(c, want)) < 1e-9, f"s = 10 τ³ - 15 τ⁴ + 6 τ⁵: want {want}, got {[round(x, 3) for x in c]}"


def test_all_six_conditions():
    for x0, x1, v0, v1, a0, a1, dur in [(0.0, 1.0, 0.0, 0.0, 2.0, 0.0, 1.0), (0.2, -0.5, 0.4, -0.3, -1.0, 0.5, 1.5)]:
        c = quintic(x0, x1, v0, v1, a0, a1, dur)
        for t, wanted in ((0.0, (x0, v0, a0)), (dur, (x1, v1, a1))):
            for name, got, want in zip(("position", "speed", "acceleration"), evaluate(c, t), wanted):
                assert abs(got - want) < 1e-8, f"{name} at t = {t}: asked for {want}, got {got:.3f}"


def test_no_clunk_when_the_plan_changes():
    state = old_move(T_CHANGE)
    fresh = retarget(state, NEW, T_NEW)(0.0)
    for j, (old, new) in enumerate(zip(state, fresh), 1):
        assert abs(old[0] - new[0]) < 1e-9 and abs(old[1] - new[1]) < 1e-9, f"joint {j}: position and speed must carry over"
        assert abs(old[2] - new[2]) < 1e-8, (
            f"joint {j}: the acceleration jumps from {old[2]:.2f} to {new[2]:.2f} rad/s² at the change. That's the clunk")


def test_stops_on_the_new_target():
    end = retarget(old_move(T_CHANGE), NEW, T_NEW)(T_NEW)
    assert math.dist([j[0] for j in end], NEW) < 1e-9, "the new move ends on the new target"
    assert max(abs(j[1]) + abs(j[2]) for j in end) < 1e-7, "at rest, with no acceleration left"
