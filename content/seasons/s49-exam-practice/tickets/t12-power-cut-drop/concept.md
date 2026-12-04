**Forward dynamics at an instant**

Given the state (θ, θ̇) and the torques τ, forward dynamics finds the accelerations:

```text
θ̈ = M(θ)⁻¹ (τ - C(θ, θ̇) θ̇ - G(θ))
```

At rest the C term vanishes, so a power cut (τ = 0) leaves θ̈ = -M⁻¹ G. Task-space accelerations follow from the Jacobian: at rest, ẍ = J θ̈.

To simulate, step forward in time. Explicit Euler moves with the old velocity; semi-implicit Euler updates the velocity first and moves with the new one. The second costs the same and stays stable, which is why physics engines use it.
