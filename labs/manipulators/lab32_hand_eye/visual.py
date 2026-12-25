"""Four marks move to their places in the picture while the arm servos, once with the right X (where the camera
sits on the hand) and once with an X that is 10 degrees and 17 mm wrong."""

import numpy as np


def main(lab, outdir):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    from labs.manipulators.toolbox import UR5E_DH, exp_so3, fk_dh, make_transform, transform_inverse
    from labs.manipulators.toolbox.sim import KinematicSim

    q0 = np.array([0.3, -1.2, 1.5, -1.87, -1.57, 0.2])
    X = make_transform(exp_so3([0.05, 0.1, 1.5]), [0.0, -0.06, 0.04])
    wrong = X @ make_transform(exp_so3(np.radians(10) * np.array([0.6, 0.6, 0.53])), [0.01, -0.01, 0.01])
    board = fk_dh(UR5E_DH, q0) @ X @ make_transform(np.eye(3), [0, 0, 0.45])
    marks = np.array([[0.05, 0.05, 0], [-0.05, 0.05, 0], [-0.05, -0.05, 0], [0.05, -0.05, 0]]) @ board[:3, :3].T + board[:3, 3]
    fig, axes = plt.subplots(1, 3, figsize=(14, 4.5))
    for ax, believed, name in ((axes[0], X, "right X"), (axes[1], wrong, "X wrong by 10° and 17 mm")):
        seen = []

        def camera(T, seen=seen):
            seen.append(lab.image_points(transform_inverse(T @ X), marks))
            return seen[-1]

        wanted = camera(fk_dh(UR5E_DH, q0))[:, :2]
        seen.clear()
        errors = lab.servo(KinematicSim(UR5E_DH, q0 + [0.15, -0.1, 0.12, 0.1, -0.1, 0.4]), camera, believed, wanted)
        track = np.array(seen)[:, :, :2]
        for i in range(4):
            line, = ax.plot(track[:, i, 0], track[:, i, 1])
            ax.plot(*track[0, i], "o", color=line.get_color())
            ax.plot(*wanted[i], "x", color="k", ms=9)
        ax.set(title=f"Marks in the picture, {name}", xlabel="x", ylabel="y", aspect="equal")
        ax.invert_yaxis()
        axes[2].semilogy(np.arange(len(errors)) * 0.02, errors, label=name)
    axes[2].set(title="The error shrinks in both cases", xlabel="t [s]", ylabel="image error")
    axes[2].legend(fontsize=8)
    fig.tight_layout()
    out = outdir / "lab32_visual_servo.png"
    fig.savefig(out, dpi=120)
    return out
