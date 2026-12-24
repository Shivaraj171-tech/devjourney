Turn only the shoulder, at 1 rad/s, with the elbow locked. How fast does the forearm turn, seen from the floor? What does the code's angular Jacobian for the forearm say?
---
Jw maps the two joint speeds to the link's own turning speed relative to the floor. The forearm is carried round by the shoulder and turned by the elbow, so its speed is the sum of the two.
---
The velocity Jacobians are correct. In `com_jacobians` change only the row for the forearm's turning speed: both joints contribute, each with the same weight.
