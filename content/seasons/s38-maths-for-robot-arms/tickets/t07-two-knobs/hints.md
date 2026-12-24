Begin with `slopes`. Copy the pattern from the last ticket, but leave q2 alone while you nudge q1. You need two calls of `height` for each joint.
---
For joint 1, take the height at q1 + n minus the height at q1 - n, both with the same q2, and divide by 2n. For joint 2, swap the roles.
---
`predict_rise` calls `slopes`, multiplies each slope by the turn of its own joint, and adds the two products.
