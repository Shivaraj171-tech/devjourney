import numpy as np
import pytest

from labs.manipulators.toolbox import computed_torque, fk_dh, quintic_reference
from labs.manipulators.toolbox.robots import UR5E_DH
from labs.manipulators.toolbox.sim import MujocoDynamics, mujoco_available

needs_mujoco = pytest.mark.skipif(not mujoco_available(), reason="optional: needs mujoco")
DT = 0.001


def drive(impl, limits, load=0.0, known=0.0, seconds=1.5, disturb=None):
    """The UR5e moves from Q_FROM to Q_TO under computed torque. The observer knows only `known` kilograms at the hand."""
    from labs.manipulators.toolbox.near import Q_FROM, Q_TO, WN, arm_model
    model, truth, belief = arm_model(load), MujocoDynamics(arm_model(load)), MujocoDynamics(arm_model(known))
    ref = quintic_reference(Q_FROM, Q_TO, seconds)

    def controller(t, q, qd):
        return computed_torque(q, qd, ref(t), WN**2, 2 * WN, truth.mass, truth.bias)

    watch = impl.TouchObserver(belief.mass, belief.bias, 50.0, DT)
    return impl.guarded_run(model, controller, watch, Q_FROM, seconds + 0.3, limits, before_step=disturb)


def test_observer_on_a_sliding_block(impl):
    """2 kg on a table: M = 2, no gravity along the motion. The motor pushes with 3 N, somebody else with -1 N."""
    watch = impl.TouchObserver(lambda q: np.array([[2.0]]), lambda q, qd: np.zeros(1), 50.0, DT)
    speed, seen = 0.7, []
    for _ in range(300):
        seen.append(watch.update(np.zeros(1), np.array([speed]), np.array([3.0]))[0])
        speed += DT * (3.0 - 1.0) / 2.0
    assert seen[0] == 0, "at the first call there is nothing to compare with, also if the arm already moves"
    assert seen[-1] == pytest.approx(-1.0, abs=1e-3), "it finds the -1 N"
    assert seen[20] == pytest.approx(-(1 - np.exp(-1)), abs=0.03), "after 1 / gain = 20 ms it knows 63 % of it"


def test_push_at_hand(impl, rng):
    J, F = rng.standard_normal((6, 6)), np.array([1.0, -2, 3, 0.1, 0.2, -0.3])
    np.testing.assert_allclose(impl.push_at_hand(J, J.T @ F), F, atol=1e-9)


def test_gap_and_speed(impl):
    assert impl.needed_gap(1.5) == pytest.approx(1.6 * 0.6 + 0.15 + 0.375 + 0.2)
    assert impl.needed_gap(0.0) == pytest.approx(0.36), "even an arm at rest needs room for the person's way while it reacts"
    for speed in (0.05, 0.4, 1.2):
        assert impl.allowed_speed(impl.needed_gap(speed), 2.0) == pytest.approx(speed), "the two undo each other"
    assert impl.allowed_speed(0.36, 2.0) == impl.allowed_speed(0.1, 2.0) == 0.0
    assert impl.allowed_speed(9.0, 0.8) == 0.8, "never above top"


def closest_while_moving(impl, react):
    """A person walks towards the hand at 1.6 m/s. The scanner looks every 0.1 s, and its answer comes 0.1 s later.
    Returns how near the person was when the arm had only just stopped [m]."""
    gap, seen, speed, order = 3.0, 3.0, 1.5, 1.5
    for k in range(4000):
        if k % 100 == 0:
            order, seen = impl.allowed_speed(seen, 1.5, react=react), gap
        speed = max(order, speed - 3.0 * DT)
        if speed == 0:
            return gap
        gap -= (speed + 1.6) * DT
    return -np.inf


def test_the_arm_stands_before_the_person_arrives(impl):
    assert closest_while_moving(impl, react=0.2) > 0, "a look can be 0.2 s old before the next one replaces it"
    assert closest_while_moving(impl, react=0.1) < 0, "forget the time between two looks, and they meet a moving arm"


def test_mass_felt_and_touch_speed(impl):
    M, J = np.diag([4.0, 1.0]), np.vstack([np.eye(3)[:, :2], np.zeros((3, 2))])
    assert impl.mass_felt(J, M, [2.0, 0, 0]) == pytest.approx(4.0)
    assert impl.mass_felt(J, M, [1.0, 1.0, 0]) == pytest.approx(1 / (0.5 / 4 + 0.5 / 1)), "the light direction decides"
    assert impl.touch_speed(140, 75_000, 15.0) == pytest.approx(0.132, abs=1e-3)
    assert impl.touch_speed(280, 75_000, 15.0, 0.6) == pytest.approx(1.346, abs=1e-3)


@needs_mujoco
def test_free_motion_is_quiet_and_a_push_is_seen(impl):
    from labs.manipulators.toolbox.near import arm_model, hand_jacobian, pusher
    import mujoco
    free = drive(impl, 1e9)
    assert free["touch"] is None and np.abs(free["r"]).max() < 0.05, "nobody there, so r is almost 0, however fast the arm moves"
    push = np.array([0.0, -30.0, 10.0])
    run = drive(impl, 1e9, disturb=pusher(push, 0.7, 1.0))
    model = arm_model()
    data = mujoco.MjData(model)
    data.qpos[:] = run["Q"][950]
    mujoco.mj_forward(model, data)
    got = impl.push_at_hand(hand_jacobian(model, data), run["r"][950])
    np.testing.assert_allclose(got[:3], push, atol=2.0, err_msg="force and direction, without a force sensor")


@needs_mujoco
def test_a_box_is_not_a_push(impl):
    assert drive(impl, 4.0, load=2.0)["touch"] is not None, "2 kg that nobody told the observer about look like a touch"
    assert drive(impl, 4.0, load=2.0, known=2.0)["touch"] is None, "with the box in the model it is quiet"


@needs_mujoco
def test_somebody_in_the_way(impl):
    from labs.manipulators.toolbox.near import Q_FROM, Q_TO, Bystander
    ref, most, left = quintic_reference(Q_FROM, Q_TO, 3.0), {}, {}
    place, after = (fk_dh(UR5E_DH, ref(t)[0])[:3, 3] for t in (1.5, 1.501))
    for name, limits in (("watched", 4.0), ("nobody watches", 1e9)):
        person = Bystander(place, after - place)
        run = drive(impl, limits, seconds=3.0, disturb=person)
        t, force = np.array(person.log).T
        most[name], left[name] = force.max(), force[-1]
        if name == "watched":
            first = t[np.argmax(force > 0)]
            assert run["touch"] is not None and 0 < run["touch"] - first < 0.03, "seen within 30 ms"
            assert np.abs(run["Qd"][-1]).max() < 0.02, "and then the arm comes to rest"
    assert most["watched"] < 60 and left["watched"] < 1, f"{most}, still pushing: {left}"
    assert left["nobody watches"] > 200


@needs_mujoco
def test_the_bump_in_mujoco(impl):
    from labs.manipulators.toolbox.near import Q_FROM, arm_model, bump, hand_jacobian
    import mujoco
    model = arm_model()
    data = mujoco.MjData(model)
    data.qpos[:] = Q_FROM
    mujoco.mj_forward(model, data)
    J, M = hand_jacobian(model, data), MujocoDynamics(model).mass(Q_FROM)
    for direction in ([1.0, 0, 0], [0, 0, 1.0], [1.0, 1, 1]):
        speed = impl.touch_speed(100.0, 75_000.0, impl.mass_felt(J, M, direction))
        assert bump(Q_FROM, direction, speed, 75_000.0) == pytest.approx(100.0, rel=0.04), f"along {direction}, your speed should give 100 N"
