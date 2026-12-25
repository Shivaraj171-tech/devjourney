"""Put some of the examples aside for a test."""
from learn.pairs import pairs


def split(recordings, every=5):
    """(to learn from, to test with): two lists of examples. One in `every` goes into the test."""
    examples = [example for recording in recordings for example in pairs(recording)]
    learn = [e for i, e in enumerate(examples) if i % every]
    test = [e for i, e in enumerate(examples) if i % every == 0]
    return learn, test
