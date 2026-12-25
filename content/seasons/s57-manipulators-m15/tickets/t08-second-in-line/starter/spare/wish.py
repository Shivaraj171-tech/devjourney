"""Do the job with the hand, and follow a wish with what is left."""
from spare.arm import times
from spare.least import least


def with_wish(J, v, wish):
    """Joint speeds that give the hand the speed v, and follow `wish` (three joint speeds) as far as that allows."""
    job = least(J, v)
    harm = least(J, times(J, wish))
    return [a + w - h for a, w, h in zip(job, wish, harm)]
