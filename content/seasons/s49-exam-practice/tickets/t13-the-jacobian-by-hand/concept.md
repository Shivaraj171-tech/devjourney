**The Jacobian**

ṗ = J(q) q̇: column j of J is how the tip moves when only joint j turns at 1 rad/s. For a planar arm, differentiate the forward kinematics.

Three uses on any paper: tip velocity (J q̇), joint speeds for a wanted tip velocity (J⁻¹ ṗ, only where det J ≠ 0), and static torques for a tip force (Jᵀ F).

Singular configurations make det J = 0. For a 2R arm, det J = l1 l2 sin q2: stretched out or folded back.
