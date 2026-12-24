from lab import viz

from dyn.bodies import ARM3, G
from dyn.forward import acceleration
from dyn.newton_euler import newton_euler
from dyn.terms import gravity, mass_matrix
from kin.arm3_dh import arm3_frames
from rigid.mat import mat_vec
from rigid.transform import T_apply

Q0 = [0.3, 0.9, -1.4]
_fall = {}


def energy(q, v):
    F = arm3_frames(q)
    height = sum(m * G * T_apply(F[i + 1], com)[2] for i, (m, com, _) in enumerate(ARM3[1]))
    return height + 0.5 * sum(a * b for a, b in zip(v, mat_vec(mass_matrix(ARM3, q), v)))


def fall(steps=50, dt=0.01):
    """The motors switch off at Q0. Midpoint steps: accurate enough to check the energy with."""
    if not _fall:
        q, v, off = list(Q0), [0.0] * 3, [0.0] * 3
        states = [(q, v)]
        for _ in range(steps):
            a = acceleration(ARM3, q, v, off)
            qm = [x + dt / 2 * y for x, y in zip(q, v)]
            vm = [x + dt / 2 * y for x, y in zip(v, a)]
            am = acceleration(ARM3, qm, vm, off)
            q, v = [x + dt * y for x, y in zip(q, vm)], [x + dt * y for x, y in zip(v, am)]
            states.append((q, v))
        _fall["states"] = states
    return _fall["states"]


def test_draw_half_a_second_without_motors():
    states = fall()
    viz.arm3d([arm3_frames(q)[1:] for q, _ in states], local=False, axes=True, name="forward", scale=0.08,
              labels=["base", "frame 1", "frame 2", "wrist"], title="Motors off for half a second",
              caption="Your accelerations, stepped through time. Nothing pushes the arm except its own weight.")
    viz.chart("Total energy", [0.01 * k for k in range(len(states))], [energy(q, v) for q, v in states], label="kinetic + potential", x_label="time (s)", y_label="joules")
    assert states


def test_holding_torque_means_no_acceleration():
    a = acceleration(ARM3, Q0, [0.0] * 3, gravity(ARM3, Q0))
    assert max(abs(x) for x in a) < 1e-9, f"at rest with exactly the gravity torque, nothing moves. Got {a}"


def test_undoes_inverse_dynamics():
    for q, v, a in [([0.4, 0.6, -0.8], [0.0] * 3, [0.0, 0.0, 5.0]), ([0.4, 0.6, -0.8], [1.0, -0.5, 2.0], [2.0, 1.0, -3.0])]:
        got = acceleration(ARM3, q, v, newton_euler(ARM3, q, v, a))
        assert max(abs(x - y) for x, y in zip(got, a)) < 1e-9, f"torques made for qddot = {a} must give it back, got {[round(x, 2) for x in got]}"


def test_a_push_at_the_elbow_moves_the_shoulder():
    tau = gravity(ARM3, [0.0, 0.0, 0.0])
    tau[2] += 1.0
    a = acceleration(ARM3, [0.0, 0.0, 0.0], [0.0] * 3, tau)
    assert a[1] < -1 and a[2] > 1, f"pushing the forearm up kicks the upper arm down: shoulder negative, elbow positive. Got {[round(x, 2) for x in a]}"


def test_a_falling_arm_keeps_its_energy():
    E = [energy(q, v) for q, v in fall()]
    worst = max(abs(e - E[0]) for e in E)
    assert worst < 0.15, f"nothing adds energy here, but it changes by {worst:.2f} J in half a second"
