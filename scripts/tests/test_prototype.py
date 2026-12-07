"""Checks for the Phase 0 prototype (content/prototypes/fk2r): every coding-task starter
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

PROTO = REPO_ROOT / "content" / "prototypes" / "fk2r"


def run(code_dir):
    """Run the prototype's tests on one code folder (lab.py next to it, as in the browser)."""
    for name in [m for m in sys.modules if m == "grabby" or m.startswith("grabby.")]:
        del sys.modules[name]  # each folder has its own grabby package
    tmp = Path(tempfile.mkdtemp())
    try:
        shutil.copytree(code_dir, tmp / "code")
        shutil.copy(REPO_ROOT / "lib" / "runner" / "lab.py", tmp / "code" / "lab.py")
        return test_runner.run_tests(str(tmp / "code"), str(PROTO / "tests"))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def solution_forward():
    spec = importlib.util.spec_from_file_location("proto_arm", PROTO / "solution" / "grabby" / "arm.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.forward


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


if __name__ == "__main__":
    unittest.main()
