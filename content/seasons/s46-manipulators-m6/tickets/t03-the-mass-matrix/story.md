**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-603: Energy meter disagrees with the model

One inertia per joint isn't enough. When the shoulder starts, the elbow feels it, and the other way round. The whole story is a 2x2 table, the mass matrix M(q), and you get it from the kinetic energy.
`dyn/mass2.py` builds it from Jacobians, one pair per link. The energy it reports is always a little off. Turn only the elbow and it's right. Turn the shoulder and it's low, even though ticket 2 already told us what the shoulder's number should be.
The chart plots the kinetic energy during a one second move: yours, and one computed straight from how fast the links move.
