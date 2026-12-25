"""The same move against a wall, with follow() watching and with nobody watching. Needs MuJoCo."""

import numpy as np


def main(lab, outdir):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    from labs.manipulators.toolbox.urdf import ARM_JOINTS, PretendDriver

    class Logged(PretendDriver):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, **kwargs)
            self.log = []

        def step(self, dt):
            super().step(dt)
            self.log.append((self.now, self.data.ctrl[0], self.data.qpos[0], self.wall_impulse))

    q0, q1 = np.array([-0.5, -1.0, 1.4, -1.9, -1.57, 0.0]), np.array([1.2, -1.2, 1.7, -2.0, -1.57, 0.5])
    s = np.linspace(0, 1, 5)
    traj = {"names": list(ARM_JOINTS), "t": 4 * s, "q": q0 + np.outer(10 * s**3 - 15 * s**4 + 6 * s**5, q1 - q0),
            "qd": np.outer(30 * s**2 - 60 * s**3 + 30 * s**4, q1 - q0) / 4}
    fig, axes = plt.subplots(2, 2, figsize=(11, 6), sharex=True, sharey="row")
    for col, (tol, name) in enumerate(((0.12, "watched"), (99.0, "nobody watches"))):
        driver = Logged(q0, wall=True)
        result = lab.follow(driver, traj, path_tol=tol)
        while driver.now < 5.0:
            driver.step(0.01)
        t, goal, q, push = np.array(driver.log).T
        axes[0, col].plot(t, goal, "--", label="commanded")
        axes[0, col].plot(t, q, label="measured")
        axes[0, col].set(title=f"{name}: {result['status']} at {result['t']:.2f} s")
        axes[1, col].plot(t, push, color="tab:red")
        axes[1, col].set(xlabel="t [s]")
    axes[0, 0].set(ylabel="shoulder pan [rad]")
    axes[1, 0].set(ylabel="push on the wall [N s]")
    axes[0, 0].legend(fontsize=8)
    fig.tight_layout()
    out = outdir / "lab34_wall.png"
    fig.savefig(out, dpi=120)
    return out
