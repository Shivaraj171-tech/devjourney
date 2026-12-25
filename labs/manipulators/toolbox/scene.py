"""The planning scene of labs 29 and 30: a UR5e made of capsules, two posts with a bar across them, and a table.

A capsule is (a, b, r): all points within r of the segment from a to b. A sphere has a == b.
The arm's capsules join the origins of its DH frames, as in lab 08. A real UR5e has its upper arm
beside that line, so for a real robot use the shapes from its maker's description.
"""

from __future__ import annotations

import numpy as np

from labs.manipulators.toolbox.robots import UR5E_DH

RADII = np.array([0.060, 0.050, 0.045, 0.040, 0.040, 0.040])  # one capsule per link [m] (our choice)
TABLE_Z = -0.02                                                # height of the table top [m]
# Links to check against each other. Neighbours always touch, and links 3-5 and 4-6 keep the same
# offset in every pose, so those pairs are left out (0-based numbers).
PAIRS = [(0, 2), (0, 3), (0, 4), (0, 5), (1, 3), (1, 4), (1, 5), (2, 5)]
OBSTACLES = [                                                  # base frame, metres
    (np.array([-0.50, -0.15, 0.0]), np.array([-0.50, -0.15, 0.70]), 0.04),   # a post before the arm
    (np.array([-0.15, -0.55, 0.0]), np.array([-0.15, -0.55, 0.70]), 0.04),   # a second one beside it
    (np.array([-0.50, -0.15, 0.70]), np.array([-0.15, -0.55, 0.70]), 0.03),  # a bar joins them
]
Q_START = np.array([-0.5, -1.0, 1.4, -1.9, -1.57, 0.0])   # hand on one side of the frame
Q_GOAL = np.array([1.9, -1.0, 1.4, -1.9, -1.57, 0.0])     # and on the other


def scene_mjcf(radii=RADII, obstacles=OBSTACLES, table_z=TABLE_Z, dh=UR5E_DH) -> str:
    """The same scene for MuJoCo: geoms link1..link6, obs0.., table. Position servos hold the joints,
    gravity is compensated, and nothing collides (labs 29-30 measure distances with mj_geomDistance)."""
    from labs.manipulators.lab04_quaternions.solution import matrix_to_quat
    from labs.manipulators.lab08_sim_fk.solution import _fmt, link_constant

    out = ['<mujoco model="planning_scene">', '  <compiler angle="radian"/>',
           '  <option timestep="0.002" integrator="implicitfast"/>', "  <worldbody>",
           f'    <geom name="table" type="plane" size="2 2 0.1" pos="0 0 {table_z}" contype="0" conaffinity="0"/>']
    for i, (a, b, r) in enumerate(obstacles):
        out.append(f'    <geom name="obs{i}" type="capsule" fromto="{_fmt(a)} {_fmt(b)}" size="{r}" '
                   'contype="0" conaffinity="0"/>')
    prev = np.eye(4)
    for i, (a, alpha, d, _) in enumerate(dh):
        out.append(f'<body name="b{i + 1}" gravcomp="1" pos="{_fmt(prev[:3, 3])}" quat="{_fmt(matrix_to_quat(prev[:3, :3]))}">'
                   f'<joint name="j{i + 1}" axis="0 0 1" damping="100" armature="0.1"/>')
        prev = link_constant(a, alpha, d)
        out.append(f'<geom name="link{i + 1}" type="capsule" fromto="0 0 0 {_fmt(prev[:3, 3])}" size="{radii[i]}" '
                   'mass="2" contype="0" conaffinity="0"/>')
    out.append("</body>" * len(dh))
    out += ["  </worldbody>", "  <actuator>"]
    out += [f'    <position joint="j{i + 1}" kp="5000"/>' for i in range(len(dh))]
    out += ["  </actuator>", "</mujoco>"]
    return "\n".join(out)


def mujoco_clearance(model, data, n_links: int = 6, distmax: float = 2.0) -> float:
    """Smallest signed distance MuJoCo finds: links against obstacles, links 2.. against the table, and
    the PAIRS of links against each other. Call mj_kinematics (or mj_step) first."""
    import mujoco
    gid = [model.geom(f"link{i + 1}").id for i in range(n_links)]
    obs = [g for g in range(model.ngeom) if (model.geom(g).name or "").startswith("obs")]
    table = model.geom("table").id
    pairs = [(a, b) for a in gid for b in obs] + [(table, a) for a in gid[1:]]
    pairs += [(gid[i], gid[j]) for i, j in PAIRS]
    return min(mujoco.mj_geomDistance(model, data, a, b, distmax, None) for a, b in pairs)
