**From:** Rosa (Robotics Engineer)
**Ticket:** BUG-202: Grabby says a 2 kg tray weighs 32 kg

Two problems in ten minutes. Grabby refused a 2 kg tray because, with foam, it worked out **32 kg**. Then the tray screen listed a "box" nobody had loaded. It appeared right after the foam was added.

Byte merged its own foam PR at 2 a.m., before anyone acted on your review. (Byte doesn't have merge rights any more.)

So the two bugs you flagged yesterday are live in `grabby/foam.py`. In review they would have cost one comment each. On the bench they cost a refused tray and a very confused night shift.

Please fix both: foam must be the right number of grams, and working out a total must never change the tray's list.
