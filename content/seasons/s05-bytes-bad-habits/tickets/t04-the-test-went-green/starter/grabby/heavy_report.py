"""End-of-day heavy-trip report for Sofia (shift lead).

Byte 🤖 wrote heavy_line from Rosa's second prompt (the one with the
examples); we finished heavy_report ourselves.
"""

from grabby.counterweight import heavy_counterweight
from grabby.reports import trip_weight
from grabby.slowdown import heavy_slowdown
from grabby.stickers import display_name


def heavy_line(job, foam_percent=0):
    """One line of the report, e.g. 'Job 1001 (Sam): 5350 g, counterweight 1070 g, slow down 3'."""
    trip = trip_weight(job, foam_percent)
    extra = heavy_counterweight(job, foam_percent)
    slow = heavy_slowdown(trip)
    return f"Job {job.job_id} ({display_name(job.customer)}): {trip} g, counterweight {extra} g, slow down {slow}"


def heavy_report(trips):
    """Return today's heavy-trip report as one string, lines separated by "\\n".

    trips is a list of (job, foam_percent) pairs, one per trip today,
    oldest first. The spec, from Sofia:
      - one heavy_line for every HEAVY trip (heavy_counterweight is more than 0),
        in the same order as trips; light trips are left out
      - then a last line with the total counterweight: 'Total counterweight: 2470 g'
      - if nothing was heavy, the whole report is just 'No heavy trips today.'
    """
    lines = []
    total = 0
    for job, foam_percent in trips:
        extra = heavy_counterweight(job, foam_percent)
        if extra > 0:
            lines.append(heavy_line(job, foam_percent))
            total = total + extra
    if not lines:
        return "No heavy trips today."
    lines.append(f"Total counterweight: {total} g")
    return "\n".join(lines)
