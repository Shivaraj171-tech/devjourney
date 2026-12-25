**From:** Maya (Tech Lead)
**Ticket:** MAN-1407: The person doesn't stop when the arm does

No fence around the new table. Instead, a scanner measures how far away the nearest person is, and the arm has to stand still before anybody can reach it.
`needed_gap()` in `near/gap.py` works out how far away the person must be. In the simulator the arm was still braking when the person arrived.
Find out what was forgotten. Nobody goes near that table until then.
