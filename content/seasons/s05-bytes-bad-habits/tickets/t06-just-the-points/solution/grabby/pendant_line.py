"""The payload line on Grabby's screen after a job is packed.

Sofia's request (FEAT-506): "After each job, show the payload as the
teach pendant has it, like 'Payload: 2 kg'. Use the number we already have
(payload_kg in grabby/reports.py). Nothing else changes."

Byte 🤖 drafted it with three "improvements" nobody asked for; we shipped
only what Sofia asked for. Extras get their own ticket, if Sofia wants them.
"""

from grabby.reports import payload_kg


def pendant_message(job, foam_percent=0):
    """The line on Grabby's screen, e.g. 'Payload: 2 kg'."""
    kg = payload_kg(job, foam_percent)
    return f"Payload: {kg} kg"
