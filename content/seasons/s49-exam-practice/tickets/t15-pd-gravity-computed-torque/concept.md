**Joint control**

PD: τ = Kp e - Kd θ̇. Under a constant load (gravity) it settles with an error. Gravity compensation adds the model's g(q) and removes it. Computed torque goes further: τ = M(q)(q̈d + Kd ė + Kp e) + C q̇ + g(q) makes the error obey ë + Kd ė + Kp e = 0, the same at every pose.

For I ë + Kd ė + Kp e = 0: ωn = √(Kp/I), ζ = Kd/(2√(Kp I)). ζ = 1 is critical damping; ζ < 1 overshoots by exp(-πζ/√(1-ζ²)).
