**Christoffel symbols and the skew-symmetry property**

The velocity terms of a robot's dynamics come from how the inertia matrix changes with the joint angles. Christoffel symbols collect those derivatives:

```text
c_ijk = ½ (∂m_kj/∂q_i + ∂m_ki/∂q_j - ∂m_ij/∂q_k),      C_kj = Σ_i c_ijk q̇_i
```

For a 2R arm, M depends only on q2, so most derivatives vanish and C has just three non-zero entries built from h = -p3 sin q2.

Choosing C this way makes N = Ṁ - 2C skew-symmetric. Then q̇ᵀ N q̇ = 0 and the arm is passive: its kinetic energy changes only by the work the torques do.
