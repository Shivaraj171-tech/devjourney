**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1102: Don't type the numbers off the data sheet

Every arm in ROS comes with a file that says how it is built. It's called a URDF. Reading it beats copying a table by hand, and it works for the next arm too.
Write `read_joints()` in `real/urdf.py`. It should return one dict per joint, in the order of the file. The start is there.
Mind the gaps. The maker leaves out what is zero, and the camera joint has almost nothing.
