def is_reliable(good_grips, grips):
    """True if the cup has made grips and at least 90% of them held."""
    return good_grips / grips >= 0.9 and grips > 0
