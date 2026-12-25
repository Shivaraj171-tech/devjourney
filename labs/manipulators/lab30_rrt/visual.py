"""The hand's way from start to goal around the two posts, seen from above: the random path, after
shortcuts, and the straight joint move that hits a post."""

import numpy as np


def main(lab, outdir):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    from labs.manipulators.toolbox import UR5E_DH, clearance, edge_free_certified, fk_dh, reach_bounds
    from labs.manipulators.toolbox.robots import UR5E_Q_MAX, UR5E_Q_MIN
    from labs.manipulators.toolbox.scene import OBSTACLES, PAIRS, Q_GOAL, Q_START, RADII, TABLE_Z

    reach = reach_bounds(UR5E_DH)

    def gap(q):
        return clearance(UR5E_DH, q, RADII, OBSTACLES, TABLE_Z, PAIRS)

    def edge_ok(p, q):
        return edge_free_certified(p, q, lambda x: gap(x) - 0.02, reach, 5e-3)

    rng = np.random.default_rng(1)
    path, nodes = lab.rrt_connect(Q_START, Q_GOAL, edge_ok, UR5E_Q_MIN, UR5E_Q_MAX, rng)
    short = lab.shortcut(path, edge_ok, rng)
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 5))
    for a, b, r in OBSTACLES:
        ax1.plot([a[0], b[0]], [a[1], b[1]], color="0.6", lw=2)
        if abs(a[2] - b[2]) > 0.1:
            ax1.add_patch(plt.Circle(a[:2], r, color="0.4"))
    ways = ((path, "tab:orange", f"first path, {lab.path_length(path):.1f} rad ({nodes} nodes)"),
            (short, "tab:blue", f"after shortcuts, {lab.path_length(short):.1f} rad"),
            ([Q_START, Q_GOAL], "tab:red", "straight move"))
    for way, color, label in ways:
        qs = np.array([p + s * (q - p) for p, q in zip(way, way[1:]) for s in np.linspace(0, 1, 40)])
        hand = np.array([fk_dh(UR5E_DH, q)[:3, 3] for q in qs])
        ax1.plot(hand[:, 0], hand[:, 1], color=color, label=label)
        ax2.plot(np.linspace(0, 100, len(qs)), [1000 * gap(q) for q in qs], color=color)
    ax1.plot(0, 0, "k^", label="robot base")
    ax1.set(xlabel="x [m]", ylabel="y [m]", title="The hand from above (the posts are grey)", aspect="equal")
    ax1.legend(fontsize=8)
    ax2.axhline(0, color="k", lw=0.8)
    ax2.axhline(20, color="k", lw=0.8, ls=":")
    ax2.set(xlabel="% of the way", ylabel="smallest gap of the whole arm [mm]", title="Below 0 the arm hits something (dotted: our margin)")
    fig.tight_layout()
    out = outdir / "lab30_rrt.png"
    fig.savefig(out, dpi=120)
    return out
