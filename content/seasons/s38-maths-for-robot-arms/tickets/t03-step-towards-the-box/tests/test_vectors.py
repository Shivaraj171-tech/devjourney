from lab import viz

from basics.vectors import step_towards


def check(gripper, box, share, want):
    x, y = step_towards(gripper, box, share)
    assert abs(x - want[0]) < 1e-9 and abs(y - want[1]) < 1e-9, (
        f"from {gripper}, {share} of the way to {box} should be {want}, got ({x:.2f}, {y:.2f})")


def test_draw_the_steps():
    gripper, box = (0.4, 0.2), (0.6, 0.6)
    path = [step_towards(gripper, box, k / 10) for k in range(11)]
    viz.points("steps", [*path, box], labels=[0] * 11 + [1], classes=("your steps", "the box"),
               x_label="x (m)", y_label="y (m)", title="Ten steps towards the box")
    check(gripper, box, 1, box)


def test_from_the_origin():
    check((0, 0), (0.6, 0.6), 0.5, (0.3, 0.3))


def test_half_way():
    check((0.4, 0.2), (0.6, 0.6), 0.5, (0.5, 0.4))


def test_already_there():
    check((0.5, 0.5), (0.5, 0.5), 1, (0.5, 0.5))


def test_backwards():
    check((0.8, 0.1), (0.2, 0.5), 0.25, (0.65, 0.2))
