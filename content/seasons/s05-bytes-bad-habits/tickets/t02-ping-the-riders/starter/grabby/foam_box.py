"""The foam box on the bench tablet: the operator types a foam percent, like "15".

Written by Byte 🤖 ("100% crash-proof"); we made it catch only what it should.
"""

from grabby.foam import foam_weight


def foam_line(text, boxes_g):
    """The line shown under the foam box on the bench tablet.

    text is exactly what the operator typed, e.g. "15" or " 20 ".
      - a whole number: the foam, e.g. 'Foam: 300 g' for "15" on 2000 g of boxes
      - anything else ("ten", "15%", ""): tell the operator how to fix it:
        'Foam: please type a whole number, like 15 (you typed "ten")'
    Only a bad foam box is the operator's mistake. Any other error is a bug in
    OUR code: let it crash, so it shows up in the logs instead of hiding.
    """
    try:
        percent = int(text)
    except ValueError:
        return f'Foam: please type a whole number, like 15 (you typed "{text}")'
    return f"Foam: {foam_weight(boxes_g, percent)} g"
