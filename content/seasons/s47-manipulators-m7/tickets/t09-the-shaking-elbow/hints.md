Three joints got the same gains, and only one of them shakes. The log lists the inertia of each joint. By what factor does the elbow differ from the other two?
---
During one tick the torque stays what it was. In 4 ms the damper changes the joint's speed by kd · dt / J, as a share of that speed. Work that out for the elbow. What does it mean when more than 100% of the speed is taken away?
---
In `joint_gains`, don't take the largest inertia for everyone. Call `pd_gains` once for each joint j, with that joint's own entry M[j][j], the same wn and a damping ratio of 1.
