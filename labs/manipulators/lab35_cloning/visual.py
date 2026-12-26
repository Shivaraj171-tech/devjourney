"""The ways of the teacher and of your copy past the post, and the action field the net has learned."""

import numpy as np


def main(lab, outdir):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    from labs.manipulators.toolbox.teach import DT, KEEP, POST, STEPS, new_job, record, teacher

    learn, _ = lab.split_recordings(record(np.random.default_rng(0), 50))
    policy = lab.train(*lab.stack(learn), np.random.default_rng(1))
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 5.5), sharex=True, sharey=True)
    rng = np.random.default_rng(11)
    for i in range(6):
        start, box = new_job(rng)
        for who, color, style in ((teacher, "0.6", "-"), (policy, "tab:blue", "--")):
            way = [start]
            for _ in range(STEPS):
                way.append(way[-1] + DT * who(np.concatenate([way[-1], box])))
            ax1.plot(*np.array(way).T, style, color=color, label=None if i else ("teacher" if who is teacher else "copy"))
        ax1.plot(*box, "s", color="tab:orange", ms=5)
    box = np.array([-0.50, 0.26])
    xs, ys = np.meshgrid(np.linspace(-0.62, -0.34, 15), np.linspace(-0.32, 0.30, 25))
    seen = np.column_stack([xs.ravel(), ys.ravel(), np.tile(box, (xs.size, 1))])
    ax2.quiver(xs, ys, *policy(seen).T, color="tab:blue", scale=5)
    X, _ = lab.stack(learn)
    ax2.plot(X[::7, 0], X[::7, 1], ".", color="0.7", ms=2, zorder=0)
    for ax in (ax1, ax2):
        ax.add_patch(plt.Circle(POST, KEEP, color="0.4"))
        ax.set(xlabel="x [m]", aspect="equal")
    ax1.set(ylabel="y [m]", title="Teacher and copy on six new jobs")
    ax1.legend(fontsize=8)
    ax2.set(title="What the net would do everywhere\n(grey: where it has seen examples)")
    fig.tight_layout()
    out = outdir / "lab35_cloning.png"
    fig.savefig(out, dpi=120)
    return out
