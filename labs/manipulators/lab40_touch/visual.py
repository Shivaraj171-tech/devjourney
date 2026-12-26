"""Somebody stands in the way: the observer's signal and the force on them, watched and not watched. And the
speed that a distance allows. Needs MuJoCo."""

import numpy as np


def main(lab, outdir):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    from labs.manipulators.toolbox import computed_torque, fk_dh, quintic_reference
    from labs.manipulators.toolbox.near import Q_FROM, Q_TO, WN, Bystander, arm_model
    from labs.manipulators.toolbox.robots import UR5E_DH
    from labs.manipulators.toolbox.sim import MujocoDynamics

    model = arm_model()
    dyn, ref = MujocoDynamics(model), quintic_reference(Q_FROM, Q_TO, 3.0)
    place, after = (fk_dh(UR5E_DH, ref(t)[0])[:3, 3] for t in (1.5, 1.501))

    def controller(t, q, qd):
        return computed_torque(q, qd, ref(t), WN**2, 2 * WN, dyn.mass, dyn.bias)

    fig, axes = plt.subplots(1, 3, figsize=(14, 4.5))
    for limits, color, name in ((1e9, "tab:red", "nobody watches"), (4.0, "tab:blue", "watched, limit 4 Nm")):
        person = Bystander(place, after - place)
        run = lab.guarded_run(model, controller, lab.TouchObserver(dyn.mass, dyn.bias, 50.0, 0.001), Q_FROM, 2.2, limits, before_step=person)
        t, force = np.array(person.log).T
        axes[0].plot(t, np.abs(run["r"]).max(axis=1), color=color, label=name)
        axes[1].plot(t, force, color=color, label=name)
    axes[0].axhline(4, color="k", lw=0.8, ls=":")
    axes[0].set(title="Largest torque in r", xlabel="t [s]", ylabel="[Nm]", xlim=(1.4, 1.8), ylim=(0, 40))
    axes[1].set(title="Force on the person", xlabel="t [s]", ylabel="[N]", xlim=(1.4, 2.2))
    axes[0].legend(fontsize=8)
    gaps = np.linspace(0, 2.2, 200)
    for walk, style in ((1.6, "-"), (2.0, "--")):
        axes[2].plot(gaps, [lab.allowed_speed(g, 1.5, person=walk) for g in gaps], style, color="tab:green", label=f"person at {walk} m/s")
    axes[2].set(title="The speed that a distance allows", xlabel="distance to the person [m]", ylabel="speed of the hand [m/s]")
    axes[2].legend(fontsize=8)
    fig.tight_layout()
    out = outdir / "lab40_touch.png"
    fig.savefig(out, dpi=120)
    return out
