"""Drive an arm from its file and its messages. One way to do it."""
import xml.etree.ElementTree as ET

import robot


def numbers(tag, key, default):
    text = default if tag is None else tag.get(key, default)
    return [float(x) for x in text.split()]


def read(text):
    joints = []
    for tag in ET.fromstring(text).findall("joint"):
        if tag.get("type") == "fixed":
            continue
        limit = tag.find("limit")
        joints.append({
            "name": tag.get("name"),
            "xyz": numbers(tag.find("origin"), "xyz", "0 0 0"),
            "rpy": numbers(tag.find("origin"), "rpy", "0 0 0"),
            "axis": numbers(tag.find("axis"), "xyz", "1 0 0"),
            **{k: float(limit.get(k)) for k in ("lower", "upper", "velocity")},
        })
    return joints


def hand(joints, message):
    angle = dict(zip(message.name, message.position))
    T = robot.origin((0, 0, 0), (0, 0, 0))
    for j in joints:
        T = robot.mul(T, robot.mul(robot.origin(j["xyz"], j["rpy"]), robot.turn(j["axis"], angle[j["name"]])))
    return T[0][3], T[1][3], T[2][3]


def plan(joints, message, goal, percent):
    angle = dict(zip(message.name, message.position))
    if any(not j["lower"] <= goal[j["name"]] <= j["upper"] for j in joints):
        return None
    seconds = 0.2
    for j in joints:
        far = abs(goal[j["name"]] - angle[j["name"]])
        seconds = max(seconds, 1.5 * far / (j["velocity"] * percent / 100))
    names = [j["name"] for j in joints]
    rest = [0.0] * len(names)
    return robot.JointTrajectory(names, [
        robot.Point([angle[n] for n in names], rest, 0.0),
        robot.Point([goal[n] for n in names], rest, seconds),
    ])


def run(text, driver, goals, percent):
    joints = read(text)

    def old():
        return driver.now() - driver.state().stamp > 0.1

    for i, goal in enumerate(goals, 1):
        if old():
            driver.cancel()
            return "no news"
        message = plan(joints, driver.state(), goal, percent)
        if message is None:
            return f"goal {i} out of range"
        move = driver.send(message)
        if move is None:
            return f"goal {i} rejected"
        while driver.status(move) == "active":
            driver.wait()
            if old():
                driver.cancel()
                return "no news"
        if driver.status(move) != "succeeded":
            return f"goal {i} aborted"
    return "done"
