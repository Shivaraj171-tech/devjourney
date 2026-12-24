**From:** Rosa (Robotics Engineer)
**Ticket:** REVIEW-503: Review Byte's bench-tablet helpers

Operators type messy things on the bench tablet: "  glass ", "Glass, eggs ,  BULBS", gripper serial numbers with or without the SN in front. Byte has opened a PR with six small helpers to tidy them up. Its words: "the module imports cleanly, so it all works".
Importing proves the file has no syntax errors. That's all. Python checks a method's arguments when that line *runs*, and a slice can be valid Python and still cut the wrong end.
Read each helper against its docstring. Trace the examples in your head. Flag only the lines that would do the wrong thing (or crash) for a real operator.
