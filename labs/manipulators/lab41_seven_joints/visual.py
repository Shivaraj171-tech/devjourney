"""Laps on the same circle: where the elbow goes with least motion alone, and with a home. Kinematics only."""

import numpy as np


def main(lab, outdir):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    from labs.manipulators.toolbox import fk_dh, fk_dh_frames
    from labs.manipulators.toolbox.robots import ARM7_DH, ARM7_Q_MAX
    from labs.manipulators.toolbox.seven import Q_HOME, circle_plan
    from labs.manipulators.toolbox.sim import KinematicSim

    plan, dt, lap = circle_plan(fk_dh(ARM7_DH, Q_HOME), 0.12, 4.0), 0.02, 200
    ways = {"least motion": lambda J, V, q: lab.least(J, V), "with a home": lambda J, V, q: lab.with_wish(J, V, 2.0 * (Q_HOME - q))}
    fig, axes = plt.subplots(1, 3, figsize=(14, 4.6))
    for ax, (name, speeds) in zip(axes, ways.items()):
        Q, _ = lab.follow(KinematicSim(ARM7_DH, Q_HOME), plan, 40.0, dt, speeds)
        for k in range(6):
            p = np.array([T[:3, 3] for T in fk_dh_frames(ARM7_DH, Q[k * lap])])
            ax.plot(p[:, 1], p[:, 2], "o-", color=plt.cm.viridis(k / 6), ms=4, label=f"after {k} laps" if k else "at the start")
        ax.set(title=f"{name}, the arm seen from the front", xlabel="y [m]", ylabel="z [m]", aspect="equal", xlim=(-0.45, 0.45), ylim=(-0.05, 0.75))
        ax.legend(fontsize=7, loc="lower right")
        used = np.abs(Q / ARM7_Q_MAX).max(axis=1)
        axes[2].plot(np.arange(len(Q)) * dt / 4.0, 100 * used, label=name)
    axes[2].axhline(100, color="k", lw=0.8, ls=":")
    axes[2].set(title="The joint nearest to its stop (dotted: the stop)", xlabel="laps", ylabel="room used [%]")
    axes[2].legend(fontsize=8)
    fig.tight_layout()
    out = outdir / "lab41_laps.png"
    fig.savefig(out, dpi=120)
    return out
