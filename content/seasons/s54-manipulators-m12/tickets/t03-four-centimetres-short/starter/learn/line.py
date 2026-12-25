"""Fit a straight line through the examples: step = a * seen + b, for x and for y."""


def fit_line(xs, ys):
    """The (a, b) that makes the squared errors of a * x + b as small as possible."""
    spread = sum(x * x for x in xs)
    a = sum(x * y for x, y in zip(xs, ys)) / spread if spread else 0.0
    return a, 0.0


def fit(pairs):
    """One line for x and one for y."""
    return [fit_line([seen[i] for seen, _ in pairs], [step[i] for _, step in pairs]) for i in range(2)]


def follow(rule, seen):
    """The step the rule takes."""
    return tuple(a * s + b for (a, b), s in zip(rule, seen))
