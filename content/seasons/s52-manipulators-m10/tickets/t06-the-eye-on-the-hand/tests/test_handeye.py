import math

from lab import viz

from see.handeye import OFFSET, to_base, turn

BOX = (0.55, 0.30)


def seen(box, hand, wrist):
    """What the camera reports for a box in the base frame."""
    in_hand = turn((box[0] - hand[0], box[1] - hand[1]), -wrist)
    return in_hand[0] - OFFSET[0], in_hand[1] - OFFSET[1]


def miss(hand, wrist_deg):
    w = math.radians(wrist_deg)
    return math.dist(to_base(seen(BOX, hand, w), hand, w), BOX) * 100


def test_wrist_straight():
    assert miss((0.4, 0.2), 0) < 1e-6


def test_wrist_at_90():
    got = miss((0.4, 0.2), 90)
    assert got < 1e-6, f"the box stands still, but your answer is {got:.1f} cm away from it"


def test_the_camera_itself():
    got = to_base((0.0, 0.0), (0.0, 0.0), math.pi / 2)
    assert math.dist(got, (0.0, 0.08)) < 1e-9, f"with the wrist at 90 degrees the camera is at (0, 0.08), got ({got[0]:.2f}, {got[1]:.2f})"


def test_one_box_from_twelve_sides():
    answers = []
    for k in range(12):
        w = math.radians(30 * k)
        hand = (BOX[0] - 0.15 * math.cos(w), BOX[1] - 0.15 * math.sin(w))
        answers.append(to_base(seen(BOX, hand, w), hand, w))
    viz.points("answers", [BOX] + answers, labels=[1] + [0] * 12, classes=("your answers", "the box"), x_label="x (m)", y_label="y (m)",
               title="One box, seen with twelve wrist angles")
    worst = max(math.dist(a, BOX) for a in answers) * 100
    assert worst < 1e-6, f"all twelve should fall on the box, the worst is {worst:.1f} cm away"
