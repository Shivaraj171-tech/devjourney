**Quintic trajectories**

Asking for zero acceleration at both ends as well as zero speed gives six conditions, so the polynomial needs six coefficients:

```text
q(t) = q0 + a3 t³ + a4 t⁴ + a5 t⁵
a3 = 10Δ / tf³,   a4 = -15Δ / tf⁴,   a5 = 6Δ / tf⁵
```

The speed peaks halfway at 1.875 Δ / tf, higher than the cubic's 1.5 Δ / tf. In return, the acceleration is continuous and zero at the ends, so there is no jolt.
