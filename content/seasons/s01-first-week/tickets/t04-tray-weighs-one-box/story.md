**From:** Rosa (Robotics Engineer)
**Ticket:** BOT-104: Overloaded tray, and no warning

Grabby carries boxes on a tray that can hold **5000 g**. This afternoon it loaded three boxes, 2500 g, 2500 g and 900 g, and the screen said the tray weighed **900 g**. The tray bent.

I tried other loads. The weight shown is always just the *last* box put on.

The total comes from `tray_weight` in `grabby/tray.py`. A tray is a list of box weights in grams, like `[2500, 2500, 900]`. Can you make it add up every box?
