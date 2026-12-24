import math

from lab import viz

from ctrl.gains import overshoot, pd_gains, pd_torque
from dyn.bodies import ARM3
from dyn.terms import mass_matrix
from kin.arm3_dh import arm3_frames
from vel.geometric import origin

STRETCHED, FOLDED = [0.0, 0.0], [1.2, -2.0]  # shoulder and elbow, held still
START, GOAL = -0.6, 0.6


def base_inertia(pose):
    return mass_matrix(ARM3, [0.0, *pose])[0][0]


def turn_base(pose, wn, zeta, seconds=1.5, dt=0.001):
    """The base joint under PD control. Its axis is vertical, so gravity can't turn it."""
    J = base_inertia(pose)
    kp, kd = pd_gains(J, wn, zeta)
    q, v, out = START, 0.0, []
    for k in range(round(seconds / dt) + 1):
        out.append((k * dt, q))
        v += dt * pd_torque(q, v, GOAL, kp, kd) / J
        q += dt * v
    return out


def measured_overshoot(log):
    return max(0.0, (max(q for _, q in log) - GOAL) / (GOAL - START))


def test_draw_a_base_turn():
    log = turn_base(STRETCHED, 10.0, 0.7)[::25]
    viz.arm3d([arm3_frames([q, *STRETCHED])[1:] for _, q in log], local=False, axes=True, name="gains", scale=0.08,
              target=origin(arm3_frames([GOAL, *STRETCHED])[-1]), labels=["base", "frame 1", "frame 2", "wrist"],
              title="The base on a spring and a damper", caption="Asked for: wn = 10 rad/s, zeta = 0.7. That should overshoot by 5% at most.")
    viz.chart("Base angle", [t for t, _ in log], [q for _, q in log], label="base (rad)", x_label="time (s)", y_label="rad", hline=GOAL)
    assert log


def test_the_spring_sets_the_frequency():
    kp, _ = pd_gains(0.5, 10.0, 1.0)
    assert abs(kp - 50.0) < 1e-9, f"kp = J wn² = 0.5 * 100, got {kp}"


def test_the_torque_brakes():
    assert pd_torque(0.0, 0.0, 0.2, 50.0, 5.0) > 0, "below the goal and at rest, push towards the goal"
    assert pd_torque(0.2, 1.0, 0.2, 50.0, 5.0) == -5.0, "on the goal and moving, only the damper acts"


def test_zeta_is_what_you_asked_for():
    for zeta in (0.3, 0.5, 0.7):
        got = measured_overshoot(turn_base(STRETCHED, 10.0, zeta))
        assert abs(got - overshoot(zeta)) < 0.02, f"zeta = {zeta} should overshoot by {100 * overshoot(zeta):.0f}%, the base goes {100 * got:.0f}% too far"


def test_critically_damped_never_overshoots():
    for pose, name in ((STRETCHED, "stretched"), (FOLDED, "folded")):
        got = measured_overshoot(turn_base(pose, 10.0, 1.0))
        assert got < 0.002, f"{name} arm, zeta = 1: no overshoot, got {100 * got:.1f}%"


def test_gains_follow_the_inertia():
    a, b = pd_gains(base_inertia(STRETCHED), 10.0, 1.0), pd_gains(base_inertia(FOLDED), 10.0, 1.0)
    assert a[0] > 4 * b[0] and a[1] > 4 * b[1], "the folded arm has under a quarter of the inertia, so both gains shrink with it"
