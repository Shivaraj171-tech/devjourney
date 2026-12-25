"""What the lens does to a straight grid, and how far each corner is from where the camera model puts it:
once with the lens ignored, once after calibration."""

import numpy as np


def main(lab, outdir):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    from labs.manipulators.toolbox import exp_so3, make_transform

    K, dist = lab.camera_matrix(820.0, 815.0, 655.0, 350.0), (-0.25, 0.08)
    board = np.array([[0.03 * x - 0.12, 0.03 * y - 0.09, 0.0] for y in range(7) for x in range(9)])
    r = np.random.default_rng(0)
    poses = [make_transform(exp_so3([*r.uniform(-0.6, 0.6, 2), r.uniform(-0.5, 0.5)]),
                            [r.uniform(-0.12, 0.12), r.uniform(-0.06, 0.06), r.uniform(0.35, 0.55)]) for _ in range(10)]
    images = [lab.project(K, dist, T, board) + 0.3 * r.normal(size=(len(board), 2)) for T in poses]
    fig, axes = plt.subplots(1, 3, figsize=(14, 4.5))
    for k in range(-4, 5):
        s = np.linspace(-1, 1, 60)
        for line in (np.column_stack([0.8 * s, np.full(60, k / 4 * 0.45)]), np.column_stack([np.full(60, k / 4 * 0.8), 0.45 * s])):
            for xy, color in ((line, "0.75"), (lab.distort(line, *dist), "tab:blue")):
                axes[0].plot(xy[:, 0], xy[:, 1], color=color, lw=1)
    axes[0].set(title="Straight lines (grey) and what the lens makes of them", aspect="equal", xlabel="x = X/Z", ylabel="y = Y/Z")
    Hs = [lab.homography(board[:, :2], uv) for uv in images]
    K0 = lab.intrinsics_from_homographies(Hs)
    fits = ((K0, (0.0, 0.0), [lab.pose_from_homography(K0, H) for H in Hs], "lens ignored"), (*lab.calibrate(board, images), "calibrated"))
    for ax, (Kf, d, T, name) in zip(axes[1:], fits):
        for Ti, uv in zip(T, images):
            e = uv - lab.project(Kf, d, Ti, board)
            ax.plot(e[:, 0], e[:, 1], ".", ms=4)
        ax.set(title=f"{name}: fx = {Kf[0, 0]:.1f}, rms {lab.rms_error(Kf, d, T, board, images):.2f} px", aspect="equal",
               xlabel="error in u [px]", ylabel="error in v [px]")
    fig.tight_layout()
    out = outdir / "lab31_calibration.png"
    fig.savefig(out, dpi=120)
    return out
