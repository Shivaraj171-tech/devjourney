"""Checks for the prototype lessons (content/prototypes/*): every coding-task starter
fails its tests, the reference solution passes, and every number the lesson states
(touch goals, predictions, recall answers) agrees with the solution.

Run from the repo root:
    python3 -m unittest discover -s scripts/tests -v
"""

import importlib.util
import math
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

import yaml

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT / "lib" / "runner"))

import test_runner  # noqa: E402

PROTOS = REPO_ROOT / "content" / "prototypes"
PROTO = PROTOS / "fk2r"
IK = PROTOS / "ik2r"


def run(code_dir, proto=PROTO):
    """Run the prototype's tests on one code folder (lab.py next to it, as in the browser)."""
    for name in [m for m in sys.modules if m == "grabby" or m.startswith("grabby.")]:
        del sys.modules[name]  # each folder has its own grabby package
    tmp = Path(tempfile.mkdtemp())
    try:
        shutil.copytree(code_dir, tmp / "code")
        shutil.copy(REPO_ROOT / "lib" / "runner" / "lab.py", tmp / "code" / "lab.py")
        return test_runner.run_tests(str(tmp / "code"), str(proto / "tests"))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def solution_module(proto=PROTO):
    spec = importlib.util.spec_from_file_location(f"proto_arm_{proto.name}", proto / "solution" / "grabby" / "arm.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def solution_forward():
    return solution_module().forward


class EveryLessonTests(unittest.TestCase):
    def test_each_lesson_has_the_five_steps_and_three_tasks(self):
        for d in sorted(p for p in PROTOS.iterdir() if (p / "lesson.yaml").exists()):
            with self.subTest(lesson=d.name):
                lesson = yaml.safe_load((d / "lesson.yaml").read_text())
                self.assertEqual(lesson["id"], d.name)
                for key in ["touch", "predict", "explain", "code", "recall"]:
                    self.assertIn(key, lesson)
                self.assertEqual(set(lesson["explain"]) >= {"idea", "maths", "proof", "primer"}, True)
                self.assertEqual(sorted(lesson["code"]["tasks"]), ["change", "fix", "write"])
                self.assertEqual(len(lesson["recall"]["questions"]), 4)
                for t in lesson["code"]["tasks"]:
                    self.assertTrue((d / "code" / t / lesson["code"]["file"]).exists(), t)


class PrototypeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.lesson = yaml.safe_load((PROTO / "lesson.yaml").read_text())
        cls.forward = staticmethod(solution_forward())

    def tip(self, q1_deg, q2_deg):
        return self.forward(math.radians(q1_deg), math.radians(q2_deg))

    def test_solution_passes(self):
        out = run(PROTO / "solution")
        self.assertTrue(out["results"] and all(r["status"] == "pass" for r in out["results"]), out["results"])

    def test_every_task_starter_fails(self):
        for task in self.lesson["code"]["tasks"]:
            with self.subTest(task=task):
                out = run(PROTO / "code" / task)
                self.assertTrue(any(r["status"] != "pass" for r in out["results"]), f"{task} starter passes already")

    def test_lengths_match_solution(self):
        self.assertEqual(self.lesson["lengths"], [0.5, 0.4])
        self.assertAlmostEqual(self.tip(0, 0)[0], sum(self.lesson["lengths"]))

    def test_touch_goals_are_reachable(self):
        reach = sum(self.lesson["lengths"])
        for g in self.lesson["touch"]["goals"]:
            self.assertLessEqual(math.hypot(*g["tip"]), reach + 1e-9, g["id"])

    def test_predictions_agree_with_solution(self):
        for p in self.lesson["predict"]["questions"]:
            with self.subTest(p=p["id"]):
                got = self.tip(*p["q"])
                self.assertAlmostEqual(got[0], p["tip"][0], places=6)
                self.assertAlmostEqual(got[1], p["tip"][1], places=6)
                shown = p["choices"][p["answer"]].strip("()").split(",")
                self.assertAlmostEqual(float(shown[0]), p["tip"][0], places=6)
                self.assertAlmostEqual(float(shown[1]), p["tip"][1], places=6)

    def test_recall_answers(self):
        qs = {q["id"]: q for q in self.lesson["recall"]["questions"]}
        self.assertAlmostEqual(self.tip(90, -90)[0], qs["r1"]["answer"], places=6)
        self.assertAlmostEqual(self.tip(30, 60)[1], qs["r4"]["answer"], places=6)
        self.assertTrue(-0.45 < math.cos(90) < -0.44)
        for q in qs.values():
            if q["kind"] == "choice":
                self.assertLess(q["answer"], len(q["choices"]))



class InverseKinematicsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.lesson = yaml.safe_load((IK / "lesson.yaml").read_text())
        cls.arm = solution_module(IK)

    def test_solution_passes(self):
        out = run(IK / "solution", IK)
        self.assertTrue(out["results"] and all(r["status"] == "pass" for r in out["results"]), out["results"])

    def test_every_task_starter_fails(self):
        for task in self.lesson["code"]["tasks"]:
            with self.subTest(task=task):
                out = run(IK / "code" / task, IK)
                self.assertTrue(any(r["status"] != "pass" for r in out["results"]), f"{task} starter passes already")

    def test_touch_goals_are_reachable(self):
        for g in self.lesson["touch"]["goals"]:
            self.arm.inverse(*g["tip"])  # raises if not

    def test_predictions_show_the_pose_they_describe(self):
        for p in self.lesson["predict"]["questions"]:
            with self.subTest(p=p["id"]):
                got = self.arm.forward(math.radians(p["q"][0]), math.radians(p["q"][1]))
                self.assertAlmostEqual(got[0], p["tip"][0], places=3)
                self.assertAlmostEqual(got[1], p["tip"][1], places=3)
        q1, q2 = self.arm.inverse(0.6, 0.3)
        self.assertAlmostEqual(math.degrees(q1), -9.83, places=2)
        self.assertAlmostEqual(math.degrees(q2), 84.26, places=2)

    def test_reachability_claims(self):
        with self.assertRaises(ValueError):
            self.arm.inverse(1.0, 0.0)
        with self.assertRaises(ValueError):
            self.arm.inverse(0.05, 0.0)

    def test_recall_answers(self):
        qs = {q["id"]: q for q in self.lesson["recall"]["questions"]}
        self.assertAlmostEqual(sum(self.lesson["lengths"]), qs["r1"]["answer"])
        L1, L2 = self.lesson["lengths"]
        self.assertAlmostEqual((0.6**2 + 0.3**2 - L1**2 - L2**2) / (2 * L1 * L2), qs["r3"]["answer"], places=9)
        a, b = self.arm.inverse(0.9, 0.0, elbow=1), self.arm.inverse(0.9, 0.0, elbow=-1)
        self.assertAlmostEqual(a[1], b[1], places=6)  # one shape only at full stretch


if __name__ == "__main__":
    unittest.main()
