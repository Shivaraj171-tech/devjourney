import math

from lab import viz

from see.camera import CX, CY
from see.servo import speed

BOX = (0.30, -0.20)


def follow(real_f=600.0, z=0.8, guess_z=0.8, seconds=5.0, dt=0.05):
    """Drive the camera with speed(). Returns its path and the pixels it saw."""
    x, y, path, pixels = 0.0, 0.0, [], []
    for _ in range(round(seconds / dt)):
        u, v = CX + real_f * (BOX[0] - x) / z, CY + real_f * (BOX[1] - y) / z
        path.append((x, y))
        pixels.append((u, v))
        if not (-2000 < u < 3000 and -2000 < v < 3000):
            break
        vx, vy = speed((u, v), guess_z)
        x, y = x + vx * dt, y + vy * dt
    return path, pixels


def test_box_on_the_right_go_right():
    vx, vy = speed((420, 240), 0.6)
    assert vx > 0 and abs(vy) < 1e-12, f"the box is right of the middle, so vx should be positive, got ({vx:.2f}, {vy:.2f})"


def test_already_in_the_middle():
    vx, vy = speed((320, 240), 0.8)
    assert abs(vx) < 1e-12 and abs(vy) < 1e-12


def test_it_arrives():
    path, pixels = follow()
    gaps = [math.dist(p, (CX, CY)) for p in pixels]
    viz.chart("gap", [0.05 * k for k in range(len(gaps))], gaps, label="gap in the picture", hline=0, x_label="s", y_label="pixels", title="How far the box is from the middle")
    off = math.dist(path[-1], BOX) * 1000
    assert off < 2, f"after {0.05 * len(path):.1f} s the camera is {off:.0f} mm from the box"


def test_a_wrong_camera_still_arrives():
    path, _ = follow(real_f=640.0, guess_z=0.9)
    off = math.dist(path[-1], BOX) * 1000
    assert off < 2, f"with f and z both a bit wrong it should still arrive, it is {off:.0f} mm away"


def test_the_gap_shrinks_by_the_share_k():
    vx, _ = speed((380, 240), 0.8, k=2.0)
    assert abs(vx - 0.16) < 1e-9, f"60 pixels at 0.8 m are 8 cm, times 2 per second is 0.16 m/s, got {vx:.2f}"
