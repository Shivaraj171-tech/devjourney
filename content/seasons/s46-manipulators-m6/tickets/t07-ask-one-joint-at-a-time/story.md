**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-607: The UR5e's shoulder has an inertia of minus 55

Newton-Euler gives torques for any arm. A controller wants more than the torque: it wants M(q) and g(q) as separate things. There's no need for new formulas. You ask the same function several times with well-chosen inputs.
`dyn/terms.py` does this for the UR5e, with the masses its maker publishes. Stretched out, it reports an inertia of -55 kg m² about the shoulder. Push it and it comes towards you, apparently.
The matrix isn't symmetric either, which is all the proof I need. Something that has nothing to do with acceleration is leaking into the columns.
The chart shows the inertia about the shoulder axis while the arm unfolds. It should start above 1 and climb.
