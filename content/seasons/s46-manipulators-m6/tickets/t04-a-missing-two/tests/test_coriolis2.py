import math

from lab import viz

from dyn.coriolis2 import coriolis_matrix, velocity_torques
from dyn.mass2 import kinetic_energy, mass_matrix
from ik.upright import upright_links


def mass_rate(q, qdot, h=1e-6):
    """dM/dt while the arm moves at qdot."""
    A = mass_matrix([x + h * v for x, v in zip(q, qdot)])
    B = mass_matrix([x - h * v for x, v in zip(q, qdot)])
    return [[(a - b) / (2 * h) for a, b in zip(r, s)] for r, s in zip(A, B)]


def from_the_energy(q, qdot, h=1e-6):
    """Lagrange, numerically: Mdot qdot - d(kinetic energy)/dq."""
    out = []
    for j, row in enumerate(mass_rate(q, qdot)):
        up, down = list(q), list(q)
        up[j] += h
        down[j] -= h
        out.append(sum(a * v for a, v in zip(row, qdot)) - (kinetic_energy(up, qdot) - kinetic_energy(down, qdot)) / (2 * h))
    return out


def test_draw_the_forearm_swinging_out():
    frames, angle, yours, true = [], [], [], []
    for k in range(51):
        t = k / 50
        q, qdot = [-0.8 + 2.0 * t, 2.4 - 2.2 * t], [2.0, -2.2]
        frames.append(upright_links(q))
        angle.append(t)
        yours.append(velocity_torques(q, qdot)[0])
        true.append(from_the_energy(q, qdot)[0])
    viz.arm3d(frames, axes=True, name="coriolis", scale=0.08, labels=["base", "shoulder", "elbow", "gripper"],
              title="Turning while the forearm swings out", caption="Both joints run at constant speed: 2.0 and -2.2 rad/s.")
    viz.chart("Shoulder torque from motion", angle, yours, label="your C qdot", x_label="time (s)", y_label="N m")
    viz.chart("Shoulder torque from motion", angle, true, label="from the energy")
    assert frames


def test_only_the_shoulder_turns():
    got = velocity_torques([0.3, math.pi / 2], [2.0, 0.0])
    assert abs(got[0]) < 1e-9 and abs(got[1] - 0.6) < 1e-9, f"elbow bent 90°, shoulder at 2 rad/s: [0, 0.6] N m, got {got}"


def test_only_the_elbow_turns():
    got = velocity_torques([0.3, math.pi / 2], [0.0, 2.0])
    assert abs(got[0] + 0.6) < 1e-9 and abs(got[1]) < 1e-9, f"elbow at 2 rad/s, shoulder still: [-0.6, 0] N m, got {got}"


def test_both_joints_turn():
    for q, qdot in [((0.3, 1.2), (2.0, 1.5)), ((0.3, 1.2), (2.0, -1.5)), ((-0.8, 2.4), (2.0, -2.2)), ((1.0, -0.7), (-1.0, 3.0))]:
        got, want = velocity_torques(q, qdot), from_the_energy(q, qdot)
        assert math.dist(got, want) < 1e-5, f"q = {q}, qdot = {qdot}: the energy says {[round(x, 3) for x in want]} N m, got {[round(x, 3) for x in got]}"


def test_mdot_minus_2c_is_skew():
    for q, qdot in [((0.3, 1.2), (2.0, 1.5)), ((-0.8, 2.4), (2.0, -2.2))]:
        Md, C = mass_rate(q, qdot), coriolis_matrix(q, qdot)
        N = [[a - 2 * c for a, c in zip(r, s)] for r, s in zip(Md, C)]
        assert abs(N[0][0]) < 1e-5 and abs(N[1][1]) < 1e-5, f"the diagonal of Mdot - 2C must be 0, got {N[0][0]:.4f} and {N[1][1]:.4f}"
        assert abs(N[0][1] + N[1][0]) < 1e-5, f"across the diagonal the signs must be opposite: {N[0][1]:.4f} and {N[1][0]:.4f}"
