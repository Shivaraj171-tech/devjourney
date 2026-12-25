"""Let the copy drive, and learn from the places it reaches."""
from learn.drive import drive
from learn.nearest import nearest
from learn.table import look


def practise(examples, teacher, start, box, steps, rounds):
    """All examples after `rounds` rounds of practice, the old ones first.

    teacher: a function that turns a view into the step a person would take.
    """
    examples = list(examples)
    for _ in range(rounds):
        way = drive(lambda seen: nearest(examples, seen), start, box, steps)
        new = [(look(hand, box), nearest(examples, look(hand, box))) for hand in way]
        examples = examples + new
    return examples
