"""A simulator for the upright two-link arm: ask for the acceleration, take a small step, repeat.

Semi-implicit Euler: update the speeds first, then move the joints with the NEW speeds.

With the motors off and no friction nothing can add energy, so kinetic + potential must stay
where it started. `energy` is there to check that.
"""
from dyn.bodies import G, M1, M2
from dyn.coriolis2 import velocity_torques
from dyn.gravity import centres_of_mass, gravity_torques
from dyn.mass2 import kinetic_energy, mass_matrix
from vel.linalg import solve


def acceleration(q, qdot, tau):
    left = [t - c - g for t, c, g in zip(tau, velocity_torques(q, qdot), gravity_torques(q))]
    return solve(mass_matrix(q), left)


def step(q, qdot, tau, dt):
    """(q, qdot) one tick later."""
    qddot = acceleration(q, qdot, tau)
    qdot_new = [v + dt * a for v, a in zip(qdot, qddot)]
    q_new = [x + dt * v for x, v in zip(q, qdot_new)]
    return q_new, qdot_new


def simulate(q0, qdot0, seconds, dt=0.005, torque=lambda t, q, qdot: [0.0, 0.0]):
    """[(q, qdot)] at every tick, the starting state first. Without `torque` the motors are off."""
    states = [(list(q0), list(qdot0))]
    for k in range(round(seconds / dt)):
        q, qdot = states[-1]
        states.append(step(q, qdot, torque(k * dt, q, qdot), dt))
    return states


def energy(q, qdot):
    """Kinetic + potential energy in joules (potential 0 at shoulder height)."""
    (_, _, z1), (_, _, z2) = centres_of_mass(q)
    return kinetic_energy(q, qdot) + G * (M1 * z1 + M2 * z2)
