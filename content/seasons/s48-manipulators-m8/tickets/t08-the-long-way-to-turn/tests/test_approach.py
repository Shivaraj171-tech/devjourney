import math

from lab import viz

from grasp.approach import grasp_yaw, tool_pose
from ik.pose_newton import newton_pose, ur5e_pose
from ik.two_link_ik import wrap
from kin.ur5e import ur5e_frames
from rigid.mat import mat_vec
from rigid.transform import rotation_of, translation_of

HOME = [0.0, -1.9, 1.9, -1.57, -1.57, 0.0]  # the gripper points down, its yaw is 90 degrees
WRIST = math.pi / 2
BOX, BOX_YAW, HALF = [-0.5, -0.2, 0.15], math.radians(170), 0.03


def corners(center, yaw, z):
    c, s = math.cos(yaw), math.sin(yaw)
    return [[center[0] + c * x - s * y, center[1] + s * x + c * y, z] for x, y in ((-HALF, -HALF), (HALF, -HALF), (HALF, HALF), (-HALF, HALF))]


def test_draw_the_approach():
    yaw = grasp_yaw(BOX_YAW, WRIST)
    q, frames, wrist = list(HOME), [], []
    start = translation_of(ur5e_pose(HOME))
    for k in range(41):
        s = k / 40
        p = [a + s * (b - a) for a, b in zip(start, BOX)]
        q, _, _ = newton_pose(tool_pose(p, WRIST + s * (yaw - WRIST)), q, 20)
        frames.append(ur5e_frames(q)[1:])
        wrist.append(math.degrees(q[5]))
    top, low = corners(BOX, BOX_YAW, BOX[2]), corners(BOX, BOX_YAW, BOX[2] - 2 * HALF)
    lines = [(a[i], a[(i + 1) % 4]) for a in (top, low) for i in range(4)] + list(zip(top, low))
    viz.arm3d(frames, local=False, axes=True, name="approach", scale=0.07, lines=lines, target=BOX,
              labels=["base", "1", "2", "3", "4", "5", "gripper"], title="Down onto a cube turned by 170 degrees",
              caption=f"Wrist 3 turns by {abs(wrist[-1] - wrist[0]):.0f} degrees on the way.")
    yaws = list(range(0, 361, 5))
    viz.chart("Turn of the wrist", yaws, [abs(math.degrees(grasp_yaw(math.radians(y), WRIST) - WRIST)) for y in yaws], label="yours", x_label="yaw of the cube (degrees)", y_label="degrees", hline=45.0)
    assert frames


def test_points_straight_down():
    T = tool_pose([0.1, 0.2, 0.3], 0.7)
    z = mat_vec(rotation_of(T), [0.0, 0.0, 1.0])
    assert abs(z[2] + 1) < 1e-9 and translation_of(T) == [0.1, 0.2, 0.3]


def test_fits_the_cube():
    for deg in range(0, 360, 20):
        yaw = grasp_yaw(math.radians(deg), WRIST)
        off = wrap(4 * (yaw - math.radians(deg))) / 4
        assert abs(off) < 1e-9, f"cube at {deg} degrees: the fingers are {math.degrees(off):.0f} degrees off its sides"


def test_never_more_than_an_eighth_of_a_turn():
    for deg in range(0, 361, 5):
        turn = math.degrees(grasp_yaw(math.radians(deg), WRIST) - WRIST)
        assert abs(turn) <= 45 + 1e-6, f"cube at {deg} degrees: the wrist turns by {turn:.0f} degrees. There is always a side within 45"


def test_from_any_wrist_angle():
    for wrist in (-170, -90, 0, 170, 350):
        turn = math.degrees(grasp_yaw(math.radians(30), math.radians(wrist))) - wrist
        assert abs(turn) <= 45 + 1e-6, f"wrist at {wrist} degrees, cube at 30: a turn of {turn:.0f} degrees"
