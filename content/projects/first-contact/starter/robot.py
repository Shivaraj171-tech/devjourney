"""A driver that plays an arm, with ROS's message fields. Read only."""
import math
from dataclasses import dataclass, field


@dataclass
class JointState:
    stamp: float
    name: list
    position: list


@dataclass
class Point:
    positions: list
    velocities: list
    time_from_start: float


@dataclass
class JointTrajectory:
    joint_names: list
    points: list = field(default_factory=list)


def mul(A, B):
    return [[sum(A[i][k] * B[k][j] for k in range(4)) for j in range(4)] for i in range(4)]


def turn(axis, q):
    """A 4x4 turn by q about a unit axis."""
    x, y, z = axis
    c, s, t = math.cos(q), math.sin(q), 1 - math.cos(q)
    return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y, 0.0],
            [t * x * y + s * z, t * y * y + c, t * y * z - s * x, 0.0],
            [t * x * z - s * y, t * y * z + s * x, t * z * z + c, 0.0],
            [0.0, 0.0, 0.0, 1.0]]


def origin(xyz, rpy):
    """A URDF <origin> as a 4x4."""
    T = mul(turn((0, 0, 1), rpy[2]), mul(turn((0, 1, 0), rpy[1]), turn((1, 0, 0), rpy[0])))
    for i in range(3):
        T[i][3] = xyz[i]
    return T


def cubic(a, b, t):
    """Angles and speeds between two points, at t seconds from the start of the move."""
    T = b.time_from_start - a.time_from_start
    u = (t - a.time_from_start) / T
    out = []
    for q0, v0, q1, v1 in zip(a.positions, a.velocities, b.positions, b.velocities):
        q = (2 * u**3 - 3 * u**2 + 1) * q0 + (u**3 - 2 * u**2 + u) * T * v0 + (3 * u**2 - 2 * u**3) * q1 + (u**3 - u**2) * T * v1
        v = ((6 * u**2 - 6 * u) * q0 + (6 * u - 6 * u**2) * q1) / T + (3 * u**2 - 4 * u + 1) * v0 + (3 * u**2 - 2 * u) * v1
        out.append((q, v))
    return out


class Driver:
    """limits: name -> (lower, upper, velocity). cable_out: seconds during which no state gets through."""

    TICK = 0.02

    def __init__(self, limits, start, cable_out=(9e9, 9e9)):
        self.limits, self.angle, self.cable_out = limits, dict(start), cable_out
        self.time, self.moves, self.log, self.why = 0.0, [], [dict(start)], None
        self.last = self._measure()

    def _measure(self):
        names = sorted(self.angle)
        return JointState(self.time, names, [self.angle[n] for n in names])

    def now(self):
        return self.time

    def state(self):
        """The newest JointState that has arrived."""
        return self.last

    def send(self, message):
        """An id, or None when the move is refused. A new move aborts the one that is still running."""
        self.why = self._refuse(message)
        if self.why:
            return None
        if self.moves and self.moves[-1]["status"] == "active":
            self.moves[-1]["status"] = "aborted"
        self.moves.append({"message": message, "start": self.time, "status": "active"})
        return len(self.moves) - 1

    def _refuse(self, m):
        if sorted(m.joint_names) != sorted(self.angle):
            return "the joint names don't fit this arm"
        if len(m.points) < 2 or any(b.time_from_start <= a.time_from_start for a, b in zip(m.points, m.points[1:])):
            return "the times have to grow from point to point"
        if any(abs(v) > 1e-6 for v in m.points[-1].velocities):
            return "the arm is still moving at the last point"
        return None

    def status(self, move):
        """ "active", "succeeded" or "aborted"."""
        return self.moves[move]["status"]

    def cancel(self):
        """Stop where the arm is."""
        if self.moves and self.moves[-1]["status"] == "active":
            self.moves[-1]["status"] = "aborted"
            self.why = "cancelled"

    def wait(self):
        """Let 0.02 s pass."""
        assert self.time < 120, "two minutes have passed and your program still waits"
        self.time += self.TICK
        move = self.moves[-1] if self.moves else None
        if move and move["status"] == "active":
            self._drive(move)
        self.log.append(dict(self.angle))
        if not self.cable_out[0] <= self.time < self.cable_out[1]:
            self.last = self._measure()

    def _drive(self, move):
        m, t = move["message"], self.time - move["start"]
        t = max(m.points[0].time_from_start, min(t, m.points[-1].time_from_start))
        k = max(i for i in range(len(m.points) - 1) if m.points[i].time_from_start <= t)
        for name, (q, v) in zip(m.joint_names, cubic(m.points[k], m.points[k + 1], t)):
            lower, upper, fastest = self.limits[name]
            if abs(q - self.angle[name]) > 1.05 * fastest * self.TICK or abs(v) > 1.001 * fastest:
                self.why = f"{name} is asked to go too fast"
            elif not lower - 1e-6 <= q <= upper + 1e-6:
                self.why = f"{name} leaves its range"
            else:
                self.angle[name] = q
                continue
            move["status"] = "aborted"
            return
        if t >= m.points[-1].time_from_start:
            move["status"] = "succeeded"
