import math

from lab import viz

from dyn.bodies import G, M1, M2
from dyn.gravity import centres_of_mass, gravity_torques
from ik.upright import upright_links

Q0, Q1 = [-0.5, 1.6], [1.3, -0.9]


def height_energy(q):
    """Potential energy in joules, straight from the two centres of mass."""
    a, b = centres_of_mass(q)
    return G * (M1 * a[2] + M2 * b[2])


def measured(q, j, h=1e-6):
    """Torque from energy: nudge joint j and see how many joules the lift costs per radian."""
    up, down = list(q), list(q)
    up[j] += h
    down[j] -= h
    return (height_energy(up) - height_energy(down)) / (2 * h)


def test_draw_the_weights_and_the_torques():
    frames, arrows, angle, yours, needed = [], [], [], [], []
    for k in range(51):
        q = [a + (b - a) * k / 50 for a, b in zip(Q0, Q1)]
        frames.append(upright_links(q))
        arrows.append([{"start": c, "vec": [0.0, 0.0, -0.012 * m * G], "label": f"{m * G:.1f} N"} for c, m in zip(centres_of_mass(q), (M1, M2))])
        angle.append(math.degrees(q[0]))
        yours.append(gravity_torques(q)[0])
        needed.append(measured(q, 0))
    viz.arm3d(frames, axes=True, arrows=arrows, name="gravity", scale=0.08, labels=["base", "shoulder", "elbow", "gripper"],
              title="Raising the arm slowly", caption="The arrows are the two weights, at the links' centres of mass.")
    viz.chart("Shoulder torque", angle, yours, label="your shoulder torque", x_label="shoulder angle (degrees)", y_label="N m")
    viz.chart("Shoulder torque", angle, needed, label="measured from the energy")
    assert frames


def test_stretched_out_level():
    shoulder, elbow = gravity_torques([0.0, 0.0])
    assert abs(elbow - 2.943) < 1e-3, f"1.5 kg at 0.2 m from the elbow: 2.943 N m, got {elbow:.3f}"
    assert abs(shoulder - 15.2055) < 1e-3, f"2 kg at 0.25 m and 1.5 kg at 0.7 m from the shoulder: 15.206 N m, got {shoulder:.3f}"


def test_level_forearm_on_a_raised_arm():
    elbow = gravity_torques([math.pi / 2, -math.pi / 2])[1]
    assert abs(elbow - 2.943) < 1e-3, f"the forearm is level here, so the elbow holds its full 2.943 N m, got {elbow:.3f}"


def test_hanging_down_needs_nothing():
    assert max(abs(t) for t in gravity_torques([-math.pi / 2, 0.0])) < 1e-9, "hanging straight down, both weights are under the joints"


def test_matches_the_energy_everywhere():
    for q in [(0.3, 0.4), (0.6, -0.9), (-0.5, 1.6), (2.2, 0.7)]:
        for j, name in enumerate(("shoulder", "elbow")):
            got, want = gravity_torques(q)[j], measured(q, j)
            assert abs(got - want) < 1e-5, f"q = {q}: lifting the {name} costs {want:.3f} N m, you say {got:.3f}"
