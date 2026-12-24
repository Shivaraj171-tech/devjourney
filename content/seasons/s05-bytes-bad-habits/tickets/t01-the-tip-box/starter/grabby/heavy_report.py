"""End-of-day heavy-lift report for Sofia (shift lead).

Byte 🤖 wrote heavy_line from Rosa's second prompt (the one with the
examples); we finished heavy_report ourselves.
"""

from grabby.counterweight import heavy_counterweight
from grabby.reports import payload_weight
from grabby.slowdown import heavy_slowdown
from grabby.notices import display_name


def heavy_line(job, foam_percent=0):
    """One line of the report, e.g. 'Job 1001 (Suction): 5350 g, counterweight 1070 g, slow down 3'."""
    payload = payload_weight(job, foam_percent)
    extra = heavy_counterweight(job, foam_percent)
    slow = heavy_slowdown(payload)
    return f"Job {job.job_id} ({display_name(job.gripper)}): {payload} g, counterweight {extra} g, slow down {slow}"


def heavy_report(lifts):
    """Return today's heavy-lift report as one string, lines separated by "\\n".

    lifts is a list of (job, foam_percent) pairs, one per lift today,
    oldest first. The spec, from Sofia:
      - one heavy_line for every HEAVY lift (heavy_counterweight is more than 0),
        in the same order as lifts; light lifts are left out
      - then a last line with the total counterweight: 'Total counterweight: 2470 g'
      - if nothing was heavy, the whole report is just 'No heavy lifts today.'
    """
    lines = []
    total = 0
    for job, foam_percent in lifts:
        extra = heavy_counterweight(job, foam_percent)
        if extra > 0:
            lines.append(heavy_line(job, foam_percent))
            total = total + extra
    if not lines:
        return "No heavy lifts today."
    lines.append(f"Total counterweight: {total} g")
    return "\n".join(lines)
