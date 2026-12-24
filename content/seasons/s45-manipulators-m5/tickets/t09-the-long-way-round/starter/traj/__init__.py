"""traj: trajectories for Grabby (Manipulators, Module 5). Plain Python, no numpy.

Built on Module 4's ik/, Module 3's vel/, Module 2's kin/ and Module 1's rigid/. A path says
WHERE the arm goes, a timing says WHEN: linear, cubic and quintic timings, the shortest safe
duration, the trapezoid, joints that arrive together, straight lines for the gripper, pacing
a path near a singularity, and joint angles without 360 degree jumps.
"""
