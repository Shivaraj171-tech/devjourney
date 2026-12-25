**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1402: The same number on a faster arm

`low_pass()` in `near/lowpass.py` needs no list of old readings. It keeps one number and moves it a tenth of the way towards each new reading. Tuned on Arm 1, 100 readings per second. Good.
Arm 2 sends 500 per second. Same file. There the value is up five times as fast after a push. And it trembles as much as on Arm 1, although it gets five times the readings.
I asked for a time constant of 0.1 s on both.
