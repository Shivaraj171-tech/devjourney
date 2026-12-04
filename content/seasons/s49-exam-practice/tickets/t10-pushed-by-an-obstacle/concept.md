**Potential fields for an arm**

Pick control points on the arm (the DH origins). Each feels a force in the workspace: an attractive pull toward where it should end, F = -ζ (o - o_goal), and, inside a radius ρ0 of an obstacle, a push away from it, F = η (1/ρ - 1/ρ0)(1/ρ²) ∇ρ.

Workspace forces become joint torques through the transpose of each point's Jacobian: τ = Σ Jᵀ F. Then step a fixed distance along τ: q ← q + α τ/‖τ‖. Repeat until near the goal.

Weak spots: local minima, and links that pass through obstacles between the control points.
