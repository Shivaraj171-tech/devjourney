**From:** Rosa (Robotics Engineer)
**Ticket:** MAN-1205: One millimetre, fifty times

The new copy is off by one millimetre per step. I can live with a millimetre. So I let it steer, and it missed the box by a hand's width.
`drift()` in `learn/drive.py` is supposed to warn me before I do such a thing. It said: one millimetre.
Each single step was fine. What did it leave out?
