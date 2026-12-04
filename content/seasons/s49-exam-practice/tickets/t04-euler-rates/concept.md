**Euler rates are not angular velocity**

With R = Rz(φ) Ry(θ) Rz(ψ), changing φ spins the body about z0, changing θ spins it about the y axis after the φ turn, and changing ψ spins it about the z axis after both turns. Angular velocities about different axes add as vectors, so

```text
ω = φ̇ (axis of φ) + θ̇ (axis of θ) + ψ̇ (axis of ψ) = B(φ, θ) [φ̇, θ̇, ψ̇]ᵀ
```

The columns of B are those three axes, written in the reference frame. They come straight out of the rotation matrices you already have: z0, the 2nd column of Rz(φ), the 3rd column of Rz(φ) Ry(θ).

Because the axes are not perpendicular, the rates are not ω's components, and |ω| is not the length of the rate vector. When two of the axes line up (θ = 0 or 180°), B loses rank: gimbal lock.
