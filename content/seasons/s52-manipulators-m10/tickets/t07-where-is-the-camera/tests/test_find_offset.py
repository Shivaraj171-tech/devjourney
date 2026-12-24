import math
import random

from lab import viz

from see.find_offset import find_offset
from see.handeye import to_base, turn

MARK = (0.50, 0.25)


def looks(offset, wrists, noise=0.0, seed=2):
    rng = random.Random(seed)
    out = []
    for deg in wrists:
        w = math.radians(deg)
        hand = (0.42 + 0.05 * math.cos(3 * w), 0.20 + 0.05 * math.sin(2 * w))
        in_hand = turn((MARK[0] - hand[0], MARK[1] - hand[1]), -w)
        out.append((hand, w, (in_hand[0] - offset[0] + rng.gauss(0, noise), in_hand[1] - offset[1] + rng.gauss(0, noise))))
    return out


def check(got, want, tol):
    off = math.dist(got, want) * 1000
    assert off < tol, f"the camera sits at {want}, got ({got[0]:.4f}, {got[1]:.4f}), {off:.1f} mm off"


def test_two_looks():
    check(find_offset(looks((0.071, 0.013), (0, 90))), (0.071, 0.013), 1e-6)


def test_another_bracket():
    check(find_offset(looks((-0.03, 0.06), (20, 200))), (-0.03, 0.06), 1e-6)


def test_noisy_reports():
    check(find_offset(looks((0.071, 0.013), range(0, 360, 30), noise=0.0005)), (0.071, 0.013), 0.8)


def test_all_looks_agree():
    seen = looks((0.071, 0.013), range(0, 360, 30))
    mine = find_offset(seen)
    old = [to_base(p, hand, w, (0.08, 0.0)) for hand, w, p in seen]
    new = [to_base(p, hand, w, mine) for hand, w, p in seen]
    viz.points("mark", old + new, labels=[0] * 12 + [1] * 12, classes=("with the old bracket", "with your offset"),
               x_label="x (m)", y_label="y (m)", title="One mark, twelve looks")
    spread = max(math.dist(a, b) for a in new for b in new) * 1000
    assert spread < 1e-6, f"the mark doesn't move, but your twelve answers are up to {spread:.1f} mm apart"
