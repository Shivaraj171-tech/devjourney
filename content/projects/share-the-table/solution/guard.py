"""The program that decides how fast the arm may be. This file is yours."""
import math

import cell


def distance(last):
    good = sorted(r for r in last if r is not None)
    if len(good) < 3:
        return 0.0
    return good[(len(good) - 1) // 2]


def room(speed):
    person = cell.WALK * (cell.REACT + speed / cell.BRAKES)
    arm = speed * cell.REACT + speed ** 2 / (2 * cell.BRAKES)
    return person + arm + cell.EXTRA


def allowed(gap):
    if room(0.0) >= gap:
        return 0.0
    # speed² / (2 · brakes) + speed · (walk / brakes + react) = what is left
    left = gap - room(0.0)
    b = cell.WALK / cell.BRAKES + cell.REACT
    speed = cell.BRAKES * (math.sqrt(b * b + 2 * left / cell.BRAKES) - b)
    return min(speed, cell.TOP)


def work(table):
    last = []
    while not table.done() and table.time <= 60:
        last = (last + [table.scan()])[-5:]
        table.go(allowed(distance(last)))
