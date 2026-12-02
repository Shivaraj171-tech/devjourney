**From:** Sofia (Shift Lead)
**Ticket:** BUG-501: "I typed 15% and the tablet says Foam: 0 g"

Customers say their parcels arrive rattling since Byte's new foam box went live on the bench tablets. Operators who type "15%" just see "Foam: 0 g" and no reason why, so Grabby packs those parcels with no foam at all. Nine reports this week, two of them from customers with broken jars.
Byte, in the chat: "My `foam_line` can never crash, I wrapped everything in `try/except Exception`." Rosa, in the chat: "That's the problem. It can't crash, so it can't tell us anything either."
Please fix `foam_line` in `grabby/foam_box.py`. When the operator types something that isn't a whole number, show them the friendly message from the docstring. Let any other error crash, so it reaches our logs.
