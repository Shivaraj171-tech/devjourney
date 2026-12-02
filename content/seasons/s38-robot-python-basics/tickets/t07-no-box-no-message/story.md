**From:** Rosa (Robotics Engineer)
**Ticket:** RPB-107: TypeError when a box is not on the shelf

People ask Grabby for a box by its label, and it answers on the screen, like **Picking bolts from slot A1**.

This morning someone asked for `springs`, which we do not stock. Instead of a polite message, the program stopped with `TypeError: can only concatenate str (not "NoneType") to str`.

When a label is not on the shelf, the screen should say **No box labelled springs on the shelf**, with whatever label was asked for. The code is in `grabby/shelf.py`. `find_slot` is fine. The trouble is in what happens after it.
