**Cubic trajectories**

A joint trajectory is a function q(t). Each thing you require of it (where it starts, where it ends, how fast it moves at each end) is one equation. A polynomial with as many coefficients as equations fits exactly.

Rest to rest gives four conditions, so a cubic:

```text
q(t) = a0 + a1 t + a2 t² + a3 t³
a0 = q0,  a1 = 0,  a2 = 3Δ / tf²,  a3 = -2Δ / tf³     (Δ = qf - q0)
```

The speed peaks halfway at 1.5 Δ / tf. The acceleration is ±6Δ / tf² at the ends, not zero, which is the cubic's weakness.
