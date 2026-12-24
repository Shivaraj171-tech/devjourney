"""dyn: dynamics for Grabby (Manipulators, Module 6). Plain Python, no numpy.

Built on Module 5's traj/, Module 4's ik/, Module 3's vel/, Module 2's kin/ and Module 1's
rigid/. Kinematics says how the arm moves, dynamics says what torque that takes:

    tau = M(q) qddot + C(q, qdot) qdot + g(q)

First by hand for the upright two-link arm, then for any arm by Newton-Euler, then the other
way round: given the torques, what does the arm do?
"""
