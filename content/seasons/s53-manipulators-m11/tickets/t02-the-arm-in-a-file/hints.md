Loop over `ET.fromstring(text).findall("joint")`. Start with name and type, and run the first test.
---
`numbers(tag, key, default)` is already written. It copes with a missing tag and a missing attribute. Use it for xyz, rpy and axis.
---
For the limits, use None when there is no limit tag. Otherwise read lower, upper and velocity with `float(limit.get(...))`.
