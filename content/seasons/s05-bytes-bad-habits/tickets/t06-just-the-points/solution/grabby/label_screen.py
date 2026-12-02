"""The label line on Grabby's screen after a job is packed.

Sofia's request (FEAT-506): "After each job, show the weight printed on the
shipping label, like 'Label: 2 kg'. Use the number we already print
(label_kg in grabby/reports.py). Nothing else changes."

Byte 🤖 drafted it with three "improvements" nobody asked for; we shipped
only what Sofia asked for. Extras get their own ticket, if Sofia wants them.
"""

from grabby.reports import label_kg


def label_message(job, foam_percent=0):
    """The line on Grabby's screen, e.g. 'Label: 2 kg'."""
    kg = label_kg(job, foam_percent)
    return f"Label: {kg} kg"
