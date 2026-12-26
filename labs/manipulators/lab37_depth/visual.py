"""The depth picture, and what your code finds on the table, seen from above. Needs MuJoCo."""

import numpy as np


def main(lab, outdir):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    from labs.manipulators.toolbox import transform_points
    from labs.manipulators.toolbox.depth import BAR, BLOCK, BRACKET, K, camera_pose, lying, picture

    tilt, rng = (0.05, -0.03), np.random.default_rng(1)
    parts = [(BRACKET, lying(-0.52, -0.04, 2.2, tilt)), (BLOCK, lying(-0.38, 0.05, 0.5, tilt)), (BAR, lying(-0.60, 0.12, -0.4, tilt))]
    depth, _ = picture(parts, tilt, rng)
    points = lab.thin(transform_points(camera_pose(), lab.cloud(depth, K)), 0.005)
    plane = lab.find_table(points, rng)
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 5))
    shown = ax1.imshow(np.where(depth > 0, depth, np.nan), cmap="viridis_r")
    fig.colorbar(shown, ax=ax1, label="depth [m]", shrink=0.8)
    ax1.set(title="The depth picture (white: no answer)", xlabel="u [px]", ylabel="v [px]")
    near = points[np.linalg.norm(points[:, :2] - [-0.5, 0.03], axis=1) < 0.25]
    ax2.plot(near[::4, 0], near[::4, 1], ".", color="0.85", ms=2)
    ex, ey, _ = lab.flat_axes(plane)
    for heap, color in zip(lab.heaps(points[lab.heights(plane, points) > 0.006], 0.018), ("tab:blue", "tab:orange", "tab:green", "tab:red")):
        box = lab.box_around(heap, plane)
        a, b = np.cos(box["yaw"]) * ex + np.sin(box["yaw"]) * ey, -np.sin(box["yaw"]) * ex + np.cos(box["yaw"]) * ey
        corners = np.array([box["centre"] + s * box["size"][0] / 2 * a + t * box["size"][1] / 2 * b
                            for s, t in ((1, 1), (1, -1), (-1, -1), (-1, 1), (1, 1))])
        ax2.plot(heap[:, 0], heap[:, 1], ".", color=color, ms=4)
        ax2.plot(corners[:, 0], corners[:, 1], color=color)
        ax2.annotate(" x ".join(f"{1000 * s:.0f}" for s in box["size"]) + " mm", (box["centre"][0], corners[:, 1].max() + 0.008), ha="center", fontsize=8)
    ax2.set(title="Heaps and their boxes from above", xlabel="x [m]", ylabel="y [m]", aspect="equal")
    fig.tight_layout()
    out = outdir / "lab37_depth.png"
    fig.savefig(out, dpi=120)
    return out
