def add_to_tray(box, tray=None):
    """Add box to tray and return it. With no tray, start a new, empty one."""
    if tray is None:
        tray = []
    tray.append(box)
    return tray
