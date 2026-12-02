**From:** Rosa (Robotics Engineer)
**Ticket:** FEAT-405: Sofia's end-of-day heavy-trip report

Sofia wants one report at the end of each shift: every heavy trip and the total counterweight Grabby needed. My first prompt to Byte was "write a heavy trip report". It came back with a CSV exporter for a database we don't have.
Second try, with context: the real function names, the exact line format, Sofia's rules and an example. That time Byte wrote a solid `heavy_line` in `grabby/heavy_report.py` and left `heavy_report` for us.
Finish `heavy_report` from the spec in its docstring.
Rule for the month: **AI writes code, you own it.** If it ships with our name on it, we understand it and we've tested it.
