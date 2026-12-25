"""Put some of the examples aside for a test."""
from learn.pairs import pairs


def split(recordings, every=5):
    """(to learn from, to test with): two lists of examples. One in `every` goes into the test."""
    learn, test = [], []
    for i, recording in enumerate(recordings):
        (learn if i % every else test).extend(pairs(recording))
    return learn, test
