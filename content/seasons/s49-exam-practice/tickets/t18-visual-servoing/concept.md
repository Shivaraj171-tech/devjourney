**Visual servoing**

A point's image position s = (u, v) moves with the camera's velocity ξ = (v_c, ω_c) as ṡ = L ξ. L, the interaction matrix (or image Jacobian), depends on u, v and the depth Z; only the translation columns contain Z.

The control law v_c = -k L⁺ (s - s*) makes the image error decay as exp(-k t) when L is exact. Each point gives two rows, so 6-dof servoing needs at least three points, four in practice.
