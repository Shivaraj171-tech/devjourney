**From:** Maya (Tech Lead)
**Ticket:** MAN-1409: How fast may it touch a hand?

Some jobs need a person's hands on the same table while the arm moves. Then distance no longer helps, and a touch must be harmless.
Write `top_speed()` in `near/contact.py`. It says how fast the arm may be so that a touch stays below a given force.
Mind the two cases. A free hand gets pushed away. A hand between the arm and the table can't go anywhere. I want to see both numbers before anyone tries it, and nobody tries it.
