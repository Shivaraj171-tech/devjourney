"""The map of elbow angles that are free along the hand's way, the way you planned through it, and the arm."""

import numpy as np


def main(lab, outdir):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    from labs.manipulators.toolbox import fk_dh_frames
    from labs.manipulators.toolbox.robots import ARM7_DH
    from labs.manipulators.toolbox.seven import PIPE, hand_line, inside_limits, pipe_gap

    poses, cols = hand_line(61), 72
    psis = 2 * np.pi * np.arange(cols) / cols
    free = lab.elbow_map(poses, psis, 0, lambda q: inside_limits(q) and pipe_gap(q) > 0.02)
    way = np.unwrap(psis[lab.plan_elbow(free, 0)])
    y = np.array([T[1, 3] for T in poses])
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 5))
    ax1.imshow(np.roll(free, cols // 2, axis=1), origin="lower", aspect="auto", cmap="Greys_r", vmin=-1.5, vmax=1, extent=(-180, 180, y[0], y[-1]))
    ax1.plot(np.degrees(way), y, color="tab:blue", lw=2.5, label="planned")
    ax1.axvline(0, color="tab:red", ls="--", label="elbow stays up")
    ax1.set(title="Elbow angles that are free (grey: blocked)", xlabel="elbow angle psi [deg]", ylabel="y of the hand [m]")
    ax1.legend(fontsize=8, loc="upper right")
    for i in range(0, 61, 10):
        for psi, color, label in ((0.0, "tab:red", "elbow up"), (way[i], "tab:blue", "planned")):
            p = np.array([T[:3, 3] for T in fk_dh_frames(ARM7_DH, lab.ik7(poses[i], psi)[0])])
            ax2.plot(p[:, 1], p[:, 2], "o-", ms=3, lw=1.5, color=color, alpha=0.25 + 0.012 * i, label=label if i == 60 else None)
    ax2.plot([PIPE[0][1]] * 2, [PIPE[0][2], 0.95], color="0.3", lw=10, solid_capstyle="round")
    ax2.set(title="The arm from the front, and the pipe", xlabel="y [m]", ylabel="z [m]", aspect="equal", xlim=(-0.45, 0.45), ylim=(-0.02, 0.95))
    ax2.legend(fontsize=8)
    fig.tight_layout()
    out = outdir / "lab42_elbow.png"
    fig.savefig(out, dpi=120)
    return out
