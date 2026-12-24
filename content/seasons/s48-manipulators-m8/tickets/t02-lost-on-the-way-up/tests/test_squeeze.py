from lab import viz

from grasp.scene import at
from grasp.squeeze import G, peak_acceleration, squeeze_needed
from ik.two_link_ik import ik_2link
from ik.upright import upright_links
from traj.quintic import quintic_timing

MASS, MU = 0.5, 0.4
X, LOW, HEIGHT, FAST = 0.55, 0.05, 0.5, 0.6


def lift(squeeze, seconds, dt=0.001):
    """[(t, gripper z, box z)]: friction carries the box as long as 2 mu N is enough for it."""
    z, v, out = 0.0, 0.0, []
    for k in range(round(seconds / dt) + 1):
        s, sd, _ = quintic_timing(k * dt, seconds)
        out.append((k * dt, HEIGHT * s, z))
        want = (HEIGHT * sd - v) / dt + G                      # to keep up with the gripper, per kg
        grip = 2 * MU * squeeze / MASS                         # what friction can give, per kg
        v += dt * (max(-grip, min(grip, want)) - G)
        z = max(0.0, z + dt * v)
        v = 0.0 if z == 0.0 and v < 0 else v
    return out


def slipped(log):
    return max(g - b for _, g, b in log)


def your_squeeze(seconds, margin=1.02):
    return squeeze_needed(MASS, MU, peak_acceleration(HEIGHT, seconds), margin)


def test_draw_the_fast_lift():
    log = lift(your_squeeze(FAST), FAST)[::12]
    viz.arm3d([upright_links(ik_2link(X, LOW + g)) for _, g, _ in log], axes=True, name="squeeze", scale=0.07,
              labels=["base", "shoulder", "elbow", "gripper"], target=at((X, LOW + HEIGHT)),
              arrows=[[{"start": at((X, LOW + b)), "vec": [0.0, 0.0, -0.12], "label": "box"}] for _, _, b in log],
              title="Half a metre in 0.6 seconds", caption="The arrow is the weight of the box. It starts where the box is.")
    t = [row[0] for row in log]
    viz.chart("Height above the table", t, [g for _, g, _ in log], label="gripper", x_label="time (s)", y_label="m")
    viz.chart("Height above the table", t, [b for _, _, b in log], label="box")
    assert log


def test_holding_still():
    assert abs(squeeze_needed(0.2, 0.1962) - 5.0) < 1e-9, "0.2 kg, mu = 0.1962, standing still: 5 N per finger"


def test_a_slow_lift():
    off = slipped(lift(your_squeeze(4.0, margin=1.1), 4.0))
    assert off < 0.002, f"even in 4 s the box slips {1000 * off:.0f} mm"


def test_the_fast_lift():
    off = slipped(lift(your_squeeze(FAST), FAST))
    assert off < 0.002, f"{MASS} kg up by {HEIGHT} m in {FAST} s: the box slips {1000 * off:.0f} mm in the fingers"


def test_not_harder_than_needed():
    for seconds in (4.0, 1.0, FAST):
        a = peak_acceleration(HEIGHT, seconds)
        least = MASS * (G + a) / (2 * MU)
        got = squeeze_needed(MASS, MU, a)
        assert abs(got - least) < 1e-9, f"a lift in {seconds} s needs {least:.1f} N per finger, you ask for {got:.1f} N"


def test_a_slippery_box_needs_more():
    assert abs(squeeze_needed(1.0, 0.2) - 2 * squeeze_needed(1.0, 0.4)) < 1e-9, "half the friction, twice the squeeze"
