"""A depth camera above a table with parts on it, for labs 37 and 38.

The picture is made with rays (MuJoCo's mj_multiRay), so it needs no graphics card and no window. The camera
looks along its own +z, x is right and y is down, as in labs 31 and 32. A pixel holds the depth z in metres,
straight out and not along the ray. 0 means that the camera got no answer.

The parts are made of boxes. A part frame is (centre, half sizes) for each box, in the part's own frame.
"""

from __future__ import annotations

import numpy as np

K = np.array([[230.0, 0, 119.5], [0, 230.0, 89.5], [0, 0, 1]])   # our made-up camera
SHAPE = (180, 240)                                                # rows, columns
FAR = 1.5                                                         # it sees nothing beyond this [m]

BRACKET = [((0.030, 0.0, 0.010), (0.050, 0.015, 0.010)),          # a long foot
           ((-0.010, 0.0, 0.040), (0.010, 0.015, 0.020)),         # a post on it, not in the middle
           ((0.060, 0.025, 0.010), (0.010, 0.010, 0.010))]        # and a small ear on one side
BLOCK = [((0.0, 0.0, 0.020), (0.035, 0.025, 0.020))]
BAR = [((0.0, 0.0, 0.015), (0.080, 0.015, 0.015))]


def camera_pose() -> np.ndarray:
    """T_base_cam: 0.7 m above the table, tilted by 25 degrees so that it sees the sides of things as well."""
    c, s = np.cos(np.radians(25)), np.sin(np.radians(25))
    T = np.eye(4)
    T[:3, :3] = np.array([[1, 0, 0], [0, -c, s], [0, -s, -c]])
    T[:3, 3] = [-0.5, -0.32, 0.70]
    return T


def lying(x: float, y: float, angle: float, tilt=(0.0, 0.0)) -> np.ndarray:
    """A pose on the table: turned by angle about the table's normal. tilt: the table's slope along x and y."""
    n = np.array([-tilt[0], -tilt[1], 1.0]) / np.sqrt(1 + tilt[0]**2 + tilt[1]**2)
    ex = np.array([np.cos(angle), np.sin(angle), 0.0])
    ex -= (ex @ n) * n
    ex /= np.linalg.norm(ex)
    T = np.eye(4)
    T[:3, :3] = np.column_stack([ex, np.cross(n, ex), n])
    T[:3, 3] = [x, y, tilt[0] * x + tilt[1] * y]
    return T


def table_mjcf(parts, tilt=(0.0, 0.0)) -> str:
    """MJCF of a table through the origin with this slope, and parts = [(boxes, pose), ...] on it."""
    from labs.manipulators.lab04_quaternions.solution import matrix_to_quat
    from labs.manipulators.lab08_sim_fk.solution import _fmt

    T = lying(0.0, 0.0, 0.0, tilt)
    out = ['<mujoco model="table">', "  <worldbody>",
           f'    <geom name="table" type="plane" size="3 3 0.1" quat="{_fmt(matrix_to_quat(T[:3, :3]))}"/>']
    for i, (boxes, pose) in enumerate(parts):
        out.append(f'    <body name="part{i}" pos="{_fmt(pose[:3, 3])}" quat="{_fmt(matrix_to_quat(pose[:3, :3]))}">')
        out += [f'      <geom type="box" pos="{_fmt(c)}" size="{_fmt(h)}"/>' for c, h in boxes]
        out.append("    </body>")
    return "\n".join(out + ["  </worldbody>", "</mujoco>"])


def rays() -> np.ndarray:
    """(rows * columns, 3): the direction of each pixel in the camera frame, with z = 1."""
    v, u = np.mgrid[:SHAPE[0], :SHAPE[1]]
    return np.column_stack([(u.ravel() - K[0, 2]) / K[0, 0], (v.ravel() - K[1, 2]) / K[1, 1], np.ones(u.size)])


def picture(parts, tilt=(0.0, 0.0), rng=None, noise: float = 0.0015, holes: float = 0.02):
    """(depth picture, which part each pixel belongs to: -1 is the table). With rng, every depth trembles by
    `noise` metres and a share `holes` of the pixels gives 0."""
    import mujoco

    model = mujoco.MjModel.from_xml_string(table_mjcf(parts, tilt))
    data = mujoco.MjData(model)
    mujoco.mj_forward(model, data)
    T = camera_pose()
    d = rays()
    length = np.linalg.norm(d, axis=1)
    out = d / length[:, None] @ T[:3, :3].T
    geom, dist = np.zeros(len(d), dtype=np.int32), np.zeros(len(d))
    mujoco.mj_multiRay(model, data, T[:3, 3], out.ravel(), None, 1, -1, geom, dist, None, len(d), 10.0)
    z = np.where(geom >= 0, dist / length, 0.0)
    z[z > FAR] = 0.0
    if rng is not None:
        z = np.where(z > 0, z + noise * rng.standard_normal(z.shape), 0.0)
        z[rng.uniform(size=z.shape) < holes] = 0.0
    owner = np.where(geom >= 0, model.geom_bodyid[geom] - 1, -1)
    return z.reshape(SHAPE), owner.reshape(SHAPE)


def surface(boxes, step: float = 0.004) -> np.ndarray:
    """(N, 3) points all over the outside of a part, about `step` apart: its drawing as a cloud."""
    out = []
    for i, (c, h) in enumerate(boxes):
        c, h = np.array(c), np.array(h)
        for axis in range(3):
            a, b = [k for k in range(3) if k != axis]
            ga, gb = (np.linspace(-h[k], h[k], max(2, int(np.ceil(2 * h[k] / step)) + 1)) for k in (a, b))
            A, B = np.meshgrid(ga, gb)
            for side in (-1, 1):
                p = np.zeros((A.size, 3))
                p[:, a], p[:, b], p[:, axis] = A.ravel(), B.ravel(), side * h[axis]
                p += c
                inside = np.zeros(len(p), dtype=bool)
                for j, (cj, hj) in enumerate(boxes):
                    if j != i:
                        inside |= np.all(np.abs(p - np.array(cj)) < np.array(hj) + 1e-9, axis=1)
                out.append(p[~inside])
    return np.vstack(out)
