from lab import viz

from plan.arm import POSTS, joints, pose
from plan.touch import distance_to_link, hits


def test_draw_a_sweep():
    sweep = [pose(d, 60) for d in range(0, 121, 3)]
    says = [hits(q, POSTS) for q in sweep]
    viz.arm(sweep, (0.5, 0.4), marks=[(x, y, "post", False) for x, y, _ in POSTS], title="A sweep with a bent elbow",
            ghost=[joints(q)[2] if h else None for q, h in zip(sweep, says)], caption="A cross on the hand: your code says the arm touches a post.")
    first = says.index(True) * 3 if True in says else None
    assert first == 36, f"with the elbow at 60 degrees the first contact should be at shoulder 36, got {first}"


def test_post_beside_the_link():
    got = distance_to_link((0.3, 0.2), (0, 0), (0.5, 0))
    assert abs(got - 0.2) < 1e-9, f"20 cm beside the link, got {got:.3f} m"


def test_post_beyond_the_hand():
    got = distance_to_link((0.7, 0.0), (0, 0), (0.5, 0))
    assert abs(got - 0.2) < 1e-9, f"20 cm past the end of the link, got {got:.3f} m"


def test_post_behind_the_shoulder():
    got = distance_to_link((-0.3, 0.4), (0, 0), (0.5, 0))
    assert abs(got - 0.5) < 1e-9, f"the shoulder is nearest, 0.5 m away, got {got:.3f} m"


def test_a_post_out_of_reach_never_stops_the_arm():
    far = [(1.1, 0.0, 0.04)]
    assert hits(pose(0, 0), far) is False, "the straight arm ends at 0.9 m, and the post stands at 1.1 m"
