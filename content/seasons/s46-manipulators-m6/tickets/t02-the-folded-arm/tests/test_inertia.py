import math

from lab import viz

from dyn.bodies import I1, I2, M1, M2
from dyn.gravity import centres_of_mass
from dyn.inertia import about_axis, forearm_distance, shoulder_inertia
from ik.upright import upright_links


def expected(q2):
    """From the positions of the centres of mass, measured from the shoulder."""
    a, b = centres_of_mass([0.0, q2])
    return I1 + M1 * (a[0] ** 2 + a[2] ** 2) + I2 + M2 * (b[0] ** 2 + b[2] ** 2)


def test_draw_the_folding_arm():
    frames, arrows, angle, yours, true = [], [], [], [], []
    for k in range(51):
        q2 = 2.7 * k / 50
        q = [0.2, q2]
        frames.append(upright_links(q))
        arrows.append([{"start": (0, 0, 0), "vec": centres_of_mass(q)[1], "label": "d"}])
        angle.append(math.degrees(q2))
        yours.append(shoulder_inertia(q2))
        true.append(expected(q2))
    viz.arm3d(frames, axes=True, arrows=arrows, name="inertia", scale=0.08, labels=["base", "shoulder", "elbow", "gripper"],
              title="Folding the forearm in", caption="d runs from the shoulder to the forearm's centre of mass.")
    viz.chart("Inertia about the shoulder", angle, yours, label="your value", x_label="elbow angle (degrees)", y_label="kg m²")
    viz.chart("Inertia about the shoulder", angle, true, label="from the positions")
    assert frames


def test_parallel_axis():
    assert abs(about_axis(0.02, 1.5, 0.0) - 0.02) < 1e-12, "an axis through the centre of mass adds nothing"
    assert abs(about_axis(0.02, 1.5, 0.2) - 0.08) < 1e-12, "0.02 + 1.5 * 0.2² = 0.08"


def test_stretched_out():
    assert abs(forearm_distance(0.0) - 0.7) < 1e-12, "stretched out: 0.5 + 0.2 m"
    assert abs(shoulder_inertia(0.0) - 0.921667) < 1e-6, f"stretched out: 0.9217 kg m², got {shoulder_inertia(0.0):.4f}"


def test_elbow_at_a_right_angle():
    d = forearm_distance(math.pi / 2)
    assert abs(d - math.sqrt(0.29)) < 1e-9, f"0.5 m along and 0.2 m up is 0.539 m from the shoulder, got {d:.3f}"


def test_every_elbow_angle():
    for deg in (30, 75, -75, 120, 150, 180):
        got, want = shoulder_inertia(math.radians(deg)), expected(math.radians(deg))
        assert abs(got - want) < 1e-9, f"elbow at {deg}°: {want:.4f} kg m², got {got:.4f}"
