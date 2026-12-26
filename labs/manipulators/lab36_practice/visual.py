"""Twelve jobs driven by the copy before and after practice, and success against the length of a plan."""

import numpy as np


def main(lab, outdir):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    from labs.manipulators.toolbox import stack, train
    from labs.manipulators.toolbox.teach import (
        DT, KEEP, POST, STEPS, PickWorld, new_job, record, record_pick, succeeded, teacher,
    )

    def fit(X, Y):
        return train(X, Y, np.random.default_rng(0))

    X, Y = stack(record(np.random.default_rng(0), 5))
    rng = np.random.default_rng(50)
    after, _, _ = lab.practise(X, Y, teacher, fit, lambda: new_job(rng), 5, 5, STEPS, DT)
    fig, axes = plt.subplots(1, 3, figsize=(14, 5))
    for ax, policy, title in ((axes[0], fit(X, Y), "5 recordings"), (axes[1], after, "and 5 rounds of practice")):
        jobs, wins = np.random.default_rng(99), 0
        for _ in range(12):
            hand, box = new_job(jobs)
            way, _ = lab.roll_out(policy, hand, box, STEPS, DT)
            ok = succeeded(way, box)
            wins += ok
            ax.plot(*way.T, color="tab:blue" if ok else "tab:red", lw=1.2, ls="-" if ok else "--")
            ax.plot(*box, "s", color="0.3", ms=4)
        ax.add_patch(plt.Circle(POST, KEEP, color="0.5"))
        ax.set(title=f"{title}: {wins} of 12 (dashed: failed)", xlabel="x [m]", aspect="equal", xlim=(-0.72, -0.28), ylim=(-0.36, 0.36))
    axes[0].set(ylabel="y [m]")
    ks, runs = (1, 5, 10, 20, 30), 40
    for k in ks:
        rng = np.random.default_rng(1)
        S, P = zip(*(lab.plans(r, k) for r in record_pick(rng, 30)))
        planner = train(np.vstack(S), np.vstack(P), rng)
        wins = sum(lab.run_plans(planner, PickWorld(far), 90) == "lifted" for far in rng.uniform(0.10, 0.16, runs))
        low, high = lab.wilson(wins, runs)
        axes[2].plot([k, k], [100 * low, 100 * high], color="tab:blue")
        axes[2].plot(k, 100 * wins / runs, "o", color="tab:blue")
    axes[2].set(title=f"The job with a pause, one training each ({runs} runs, Wilson's range)", xlabel="steps in a plan", ylabel="lifted [%]", ylim=(-3, 103))
    axes[2].title.set_fontsize(10)
    fig.tight_layout()
    out = outdir / "lab36_practice.png"
    fig.savefig(out, dpi=120)
    return out
