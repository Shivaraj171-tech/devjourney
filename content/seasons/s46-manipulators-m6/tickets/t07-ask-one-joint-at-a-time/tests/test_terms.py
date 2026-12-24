from lab import viz

from dyn.bodies import ARM3, UR5E
from dyn.newton_euler import newton_euler
from dyn.terms import bias, gravity, mass_matrix
from kin.ur5e import ur5e_frames
from rigid.mat import mat_vec
from vel.geometric import origin

Q0 = [0.0, -2.0, 2.2, -1.8, -1.57, 0.0]
Q1 = [0.0, -0.3, 0.3, -1.57, -1.57, 0.0]


def test_draw_the_ur5e_stretching_out():
    frames, reach, yours = [], [], []
    for k in range(25):
        q = [a + (b - a) * k / 24 for a, b in zip(Q0, Q1)]
        F = ur5e_frames(q)
        frames.append(F[1:])
        reach.append(k / 24)
        yours.append(mass_matrix(UR5E, q)[1][1])
    viz.arm3d(frames, local=False, axes=True, name="terms", target=origin(ur5e_frames(Q1)[-1]), scale=0.07,
              labels=["base", "frame 1", "frame 2", "3", "4", "5", "flange"], title="Folded to stretched out",
              caption="Only the shoulder, elbow and wrist 1 move. How hard is the shoulder to turn?")
    viz.chart("Inertia about the shoulder axis", reach, yours, label="your M22", x_label="share of the move", y_label="kg m²")
    assert frames


def test_symmetric():
    M = mass_matrix(ARM3, [0.4, 0.6, -0.8])
    worst = max((abs(M[i][j] - M[j][i]), i + 1, j + 1) for i in range(3) for j in range(3))
    assert worst[0] < 1e-9, f"M must be symmetric: M{worst[1]}{worst[2]} and M{worst[2]}{worst[1]} differ by {worst[0]:.3f}"


def test_the_forearm_on_its_own():
    M = mass_matrix(ARM3, [0.0, 0.0, 0.0])
    assert abs(M[2][2] - 0.0365) < 1e-9, f"0.0095 + 1.2 * 0.15² = 0.0365 kg m², got {M[2][2]:.4f}"


def test_inertia_does_not_depend_on_the_base_angle():
    A, B = mass_matrix(ARM3, [0.0, 0.5, 0.7]), mass_matrix(ARM3, [1.9, 0.5, 0.7])
    assert max(abs(a - b) for r, s in zip(A, B) for a, b in zip(r, s)) < 1e-9, "turning the whole arm about its base changes no inertia"


def test_the_parts_add_up():
    for arm, q, v, a in [(ARM3, [0.4, 0.6, -0.8], [1.0, -0.5, 2.0], [2.0, 1.0, -3.0]), (UR5E, Q0, [0.5, -1.0, 1.0, 0.3, 0.0, 2.0], [1.0, 2.0, -1.0, 0.0, 3.0, 1.0])]:
        whole = newton_euler(arm, q, v, a)
        parts = [m + b for m, b in zip(mat_vec(mass_matrix(arm, q), a), bias(arm, q, v))]
        worst = max(abs(x - y) for x, y in zip(whole, parts))
        assert worst < 1e-9, f"M qddot + bias must equal Newton-Euler's torque on a {len(q)}-joint arm, they differ by up to {worst:.2f} N m"


def test_bias_at_rest_is_gravity():
    q = [0.4, 0.6, -0.8]
    assert max(abs(a - b) for a, b in zip(bias(ARM3, q, [0.0] * 3), gravity(ARM3, q))) < 1e-12
