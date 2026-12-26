"""The speed of a joint by differences, by a low-pass, and by your filter with its own doubt."""

import numpy as np


def main(lab, outdir):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    from labs.manipulators.toolbox import quintic_reference

    dt, noise = 0.002, 5e-4
    ref, t = quintic_reference([0.0], [1.7], 2.0), np.arange(0, 3, 0.002)
    truth = np.array([[ref(s)[0][0], ref(s)[1][0]] for s in t])
    z = truth[:, 0] + noise * np.random.default_rng(0).standard_normal(len(t))
    raw = lab.difference_speed(z, dt)
    fig, axes = plt.subplots(1, 3, figsize=(14, 4.5))
    axes[0].plot(t, raw, color="0.75", lw=0.6, label="differences")
    axes[0].plot(t, lab.low_pass(raw, dt, 0.02), color="tab:orange", label="low-pass, 20 ms")
    axes[0].plot(t, truth[:, 1], "k--", lw=1, label="truth")
    axes[0].set(title="Without a filter, and with a simple one", xlabel="t [s]", ylabel="speed [rad/s]")
    axes[0].legend(fontsize=8)
    for ax, sigma_a in ((axes[1], 10.0), (axes[2], 0.3)):
        X, sd, surprise = lab.track(z, dt, sigma_a, noise)
        ax.fill_between(t, X[:, 1] - 2 * sd[:, 1], X[:, 1] + 2 * sd[:, 1], color="tab:blue", alpha=0.25, label="its own 2 sd")
        ax.plot(t, X[:, 1], color="tab:blue", label="filter")
        ax.plot(t, truth[:, 1], "k--", lw=1, label="truth")
        ax.set(title=f"sigma_a = {sigma_a:g}: mean surprise {surprise[150:].mean():.2f}", xlabel="t [s]", ylim=(-0.4, 2.0))
        ax.legend(fontsize=8)
    fig.tight_layout()
    out = outdir / "lab39_kalman.png"
    fig.savefig(out, dpi=120)
    return out
