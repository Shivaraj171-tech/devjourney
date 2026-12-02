**From:** Orbit Orders alerts (paging: you, on-call)
**Ticket:** INC-203: Packing cell 4 controller crashing

INC-203 P1. The controller screen for packing cell 4 crashes on every refresh. Grabby in cell 4 has stopped.
Cell 4 got a brand-new suction cup (cup-114) at 12:01. Other cells OK.
Changed Monday. The screen shows each cup's grip score, from `grabby/grip.py` (author Byte).
On call, you. Rosa is on a train with no signal.
Full traceback in the logs panel above the code. Read it **bottom up**. The last line says *what* went wrong. The lines above it say *where*, ending in our code.
Goal: the screen works again, and new cups show "New cup" instead of crashing. The clock is running. A careful fix beats a fast wrong one.
