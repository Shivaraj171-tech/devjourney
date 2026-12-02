"""Tidying up what operators type on the bench tablet.

Written by Byte 🤖: "Operators type messy things. These helpers clean them up."
"""

from grabby.speed_rules import FRAGILE


def clean_label(text):
    """A box label as typed, tidied up: '  glass ' -> 'GLASS'."""
    return text.strip().upper()


def is_fragile_label(text):
    """True if what the operator typed is one of our fragile labels."""
    return clean_label(text) in FRAGILE


def operator_note(note):
    """The operator's note for Grabby's screen: 20 characters at most.

    A longer note keeps its first 17 characters and ends with '...'.
    """
    note = note.strip()
    if len(note) <= 20:
        return note
    return note[:17] + "..."


def careful_list(text):
    """The labels to handle gently today, tidied: 'Glass, eggs ,  BULBS' -> ['glass', 'eggs', 'bulbs']."""
    return text.lower().split(",", strip=True)


def local_phone(phone):
    """Drop our country code if it's there: '+1 555 010 2345' -> '555 010 2345'."""
    if phone.startswith("+1 "):
        return phone[3:]
    return phone


def screen_phone(phone):
    """The on-call phone on Grabby's screen: only the last 4 digits, '+1 555 010 2345' -> '...2345'."""
    return "..." + phone[:-4]
