import math

from lab import viz

from dyn.bodies import I1, I2, M1, M2
from dyn.gravity import centres_of_mass
from dyn.inertia import shoulder_inertia
from dyn.mass2 import com_jacobians, kinetic_energy, mass_matrix
from ik.upright import upright_links
from traj.quintic import quintic_timing

Q0, Q1, T = [-0.6, 0.5], [0.9, 1.8], 1.0


def by_hand(q, qdot, h=1e-6):
    """Kinetic energy from the motion itself: speeds of the centres of mass, plus the turning."""
    after = centres_of_mass([x + h * v for x, v in zip(q, qdot)])
    before = centres_of_mass([x - h * v for x, v in zip(q, qdot)])
    v1, v2 = (math.dist(a, b) / (2 * h) for a, b in zip(after, before))
    return 0.5 * (M1 * v1 ** 2 + I1 * qdot[0] ** 2 + M2 * v2 ** 2 + I2 * (qdot[0] + qdot[1]) ** 2)


def test_draw_the_energy_of_a_move():
    frames, arrows, times, yours, true = [], [], [], [], []
    for k in range(51):
        t = T * k / 50
        s, sd, _ = quintic_timing(t, T)
        q = [a + s * (b - a) for a, b in zip(Q0, Q1)]
        qdot = [sd * (b - a) for a, b in zip(Q0, Q1)]
        frames.append(upright_links(q))
        arrows.append([{"start": c, "vec": [0.15 * (J[0][0] * qdot[0] + J[0][1] * qdot[1]), 0.0, 0.15 * (J[1][0] * qdot[0] + J[1][1] * qdot[1])], "label": "v (x0.15)"}
                       for c, (J, _) in zip(centres_of_mass(q), com_jacobians(q))])
        times.append(t)
        yours.append(kinetic_energy(q, qdot))
        true.append(by_hand(q, qdot))
    viz.arm3d(frames, axes=True, arrows=arrows, name="mass", scale=0.08, labels=["base", "shoulder", "elbow", "gripper"],
              title="One second across", caption="The arrows are the velocities of the two centres of mass.")
    viz.chart("Kinetic energy", times, yours, label="from your M(q)", x_label="time (s)", y_label="joules")
    viz.chart("Kinetic energy", times, true, label="from the motion")
    assert frames


def test_only_the_shoulder_turns():
    for q2 in (0.0, 0.8, 2.0):
        got = mass_matrix([0.4, q2])[0][0]
        assert abs(got - shoulder_inertia(q2)) < 1e-9, f"M11 is ticket 2's inertia with the elbow locked: {shoulder_inertia(q2):.4f}, got {got:.4f}"


def test_symmetric():
    M = mass_matrix([0.3, 1.1])
    assert abs(M[0][1] - M[1][0]) < 1e-12, f"M12 and M21 must be equal: {M[0][1]:.4f} and {M[1][0]:.4f}"


def test_the_coupling():
    M = mass_matrix([0.3, 0.0])
    assert abs(M[0][1] - 0.23) < 1e-9, f"stretched out, M12 = 0.23 kg m², got {M[0][1]:.4f}"
    assert abs(M[1][1] - 0.08) < 1e-9, f"M22 = 0.08 kg m², got {M[1][1]:.4f}"


def test_energy_matches_the_motion():
    for q, qdot in [((0.3, 0.8), (1.0, 0.0)), ((0.3, 0.8), (0.0, 1.0)), ((0.3, 0.8), (1.0, -1.0)), ((-0.7, 2.0), (2.0, 1.5))]:
        got, want = kinetic_energy(q, qdot), by_hand(q, qdot)
        assert abs(got - want) < 1e-6, f"q = {q}, qdot = {qdot}: the links carry {want:.4f} J, your M says {got:.4f} J"
