"""The drawing before and after it settles on the points, and how fast the two ways get there. Needs MuJoCo."""

import numpy as np


def main(lab, outdir):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    from labs.manipulators.lab37_depth import solution as lab37
    from labs.manipulators.toolbox import exp_so3, log_so3, make_transform, transform_points
    from labs.manipulators.toolbox.depth import BRACKET, K, camera_pose, lying, picture, surface

    tilt, rng = (0.05, -0.03), np.random.default_rng(4)
    T = lying(-0.5, 0.0, 2.2, tilt)
    depth, _ = picture([(BRACKET, T)], tilt, rng)
    points = lab37.thin(transform_points(camera_pose(), lab37.cloud(depth, K)), 0.005)
    plane = lab37.find_table(points, rng)
    seen = lab37.heaps(points[lab37.heights(plane, points) > 0.006], 0.018)[0]
    drawing = surface(BRACKET)
    N = lab.normals(drawing)
    fig = plt.figure(figsize=(14, 4.8))
    first = lab.guesses(drawing, seen, plane, 8)[0]
    best = lab.find_part(drawing, seen, plane)
    for i, (pose, title) in enumerate(((first, "first guess"), (best, "the best of eight, settled"))):
        ax = fig.add_subplot(1, 3, i + 1, projection="3d")
        laid = transform_points(pose, drawing)
        ax.plot(*laid.T, ".", color="0.7", ms=2, label="drawing")
        ax.plot(*seen.T, ".", color="tab:blue", ms=5, label="seen")
        ax.set(title=f"{title}: misses by {1000 * lab.miss(drawing, seen, pose):.1f} mm")
        ax.set_box_aspect(np.ptp(laid, axis=0))
        ax.set_xticklabels([]), ax.set_yticklabels([]), ax.set_zticklabels([])
        ax.view_init(35, -110)
    ax = fig.add_subplot(1, 3, 3)
    rough = T @ make_transform(exp_so3([0.1, -0.1, 0.22]), [0.004, -0.004, 0.003])
    rounds = [0, 1, 2, 3, 5, 8, 12, 20, 35, 60]
    for way, color in (("point", "tab:orange"), ("plane", "tab:blue")):
        turned = [np.degrees(np.linalg.norm(log_so3(T[:3, :3].T @ lab.settle(drawing, seen, rough, k, way, N)[:3, :3]))) for k in rounds]
        ax.semilogy(rounds, turned, "o-", color=color, label=way)
    ax.set(title="From a rough pose, 15 degrees off", xlabel="rounds", ylabel="angle to the true pose [deg]")
    ax.legend()
    fig.tight_layout()
    out = outdir / "lab38_icp.png"
    fig.savefig(out, dpi=120)
    return out
