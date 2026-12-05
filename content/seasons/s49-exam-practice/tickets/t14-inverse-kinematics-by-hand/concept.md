**Inverse kinematics of a 2R arm**

Check reach first: |l1 - l2| ≤ r ≤ l1 + l2. Then cos q2 = (x² + y² - l1² - l2²)/(2 l1 l2), q2 = ± acos(...), and q1 = atan2(y, x) - atan2(l2 sin q2, l1 + l2 cos q2).

Two solutions (elbow up and elbow down) inside the ring, one on its edge, none outside. Use atan2 for angles, never atan(y/x).
