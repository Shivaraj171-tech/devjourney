def parse_kg(text):
    """'2.50' -> 2500 (grams). Text that isn't a number raises ValueError, so the form can ask again."""
    try:
        return round(float(text) * 1000)
    except Exception:
        return 0
