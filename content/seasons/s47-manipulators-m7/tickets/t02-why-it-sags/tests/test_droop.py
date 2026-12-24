import math

from lab import viz

from ctrl.droop import droop, rest_pose
from ctrl.gains import pd_torque
from ctrl.loop import run
from ik.upright import upright_links, upright_tip

GOAL, KD = [0.5, 0.3], [14.0, 4.0]
KP = [80.0, 30.0]
_runs = {}


def settle(kp):
    """What the arm really does: PD only, from the goal pose, until it hangs still."""
    if tuple(kp) not in _runs:
        def controller(t, q, qdot):
            return [pd_torque(x, v, g, p, d) for x, v, g, p, d in zip(q, qdot, GOAL, kp, KD)]
        _runs[tuple(kp)] = run(controller, GOAL, 4.0)
    return _runs[tuple(kp)]


def test_draw_the_sag():
    log = settle(KP)[:750:15]
    predicted = rest_pose(GOAL, KP)
    viz.arm3d([upright_links(q) for _, q, _, _ in log], axes=True, name="droop", scale=0.08, target=upright_tip(GOAL),
              points=[(*upright_tip(predicted), "your prediction")], labels=["base", "shoulder", "elbow", "gripper"],
              title="Switched on at the goal, and it sags", caption="PD control only. The target is where the arm was told to stay.")
    viz.chart("Shoulder angle", [t for t, *_ in log], [q[0] for _, q, _, _ in log], label="shoulder (rad)", x_label="time (s)", y_label="rad", hline=predicted[0])
    assert log


def test_springs_balance_gravity():
    from dyn.gravity import gravity_torques
    q = rest_pose(GOAL, KP)
    springs = [k * (g - x) for k, g, x in zip(KP, GOAL, q)]
    assert math.dist(springs, gravity_torques(q)) < 1e-6, f"at your rest pose the springs give {[round(s, 2) for s in springs]} N m and gravity asks for {[round(s, 2) for s in gravity_torques(q)]}"


def test_prediction_matches_the_arm():
    for kp in (KP, [160.0, 60.0]):
        real, got = settle(kp)[-1][1], rest_pose(GOAL, kp)
        assert math.dist(real, got) < 1e-4, f"kp = {kp}: the arm rests at {[round(x, 3) for x in real]}, you predict {[round(x, 3) for x in got]}"


def test_the_arm_sags_down():
    d = droop(GOAL, KP)
    assert d[0] > 0 and d[1] > 0, f"gravity pulls both joints below their goals, so goal - rest is positive. Got {[round(x, 3) for x in d]}"


def test_stiffer_is_better_but_never_perfect():
    soft, stiff = droop(GOAL, KP)[0], droop(GOAL, [160.0, 60.0])[0]
    assert 0 < stiff < 0.6 * soft, f"twice the stiffness, about half the sag: {soft:.3f} and {stiff:.3f} rad"
