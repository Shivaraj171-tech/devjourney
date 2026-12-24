"""ctrl: control for Grabby (Manipulators, Module 7). Plain Python, no numpy.

Built on Module 6's dyn/ and everything below it. Dynamics says what the arm does with a
torque. Control picks the torque, many times a second, from where the arm is and where it
should be. A controller here is a function (t, q, qdot) -> torques.
"""
