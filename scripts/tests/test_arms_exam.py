"""The robot arm exam (content/assessment/arms-exam.yaml): two questions per module, and the
fact behind every right answer is recomputed.

Run from the repo root:
    python3 -m unittest discover -s scripts/tests -v
"""

import re
import subprocess
import sys
import unittest
from collections import Counter
from pathlib import Path

import yaml

REPO_ROOT = Path(__file__).resolve().parents[2]
EXAM = yaml.safe_load((REPO_ROOT / "content" / "assessment" / "arms-exam.yaml").read_text(encoding="utf-8"))
ROAD = (REPO_ROOT / "lib" / "arms" / "road.ts").read_text(encoding="utf-8")


class ArmsExamTests(unittest.TestCase):
    def test_two_questions_per_module(self):
        modules = re.findall(r'^    id: "(m\d+)"', ROAD, re.M)
        self.assertEqual(Counter(i["stop"] for i in EXAM["items"]), Counter({m: 2 for m in modules}))
        self.assertEqual(len({i["id"] for i in EXAM["items"]}), len(EXAM["items"]))
        self.assertGreater(EXAM["pass"], len(EXAM["items"]) * 0.7)

    def test_shape(self):
        for i in EXAM["items"]:
            with self.subTest(item=i["id"]):
                self.assertEqual(len(set(i["choices"])), len(i["choices"]))
                self.assertIn(i["answer"], range(len(i["choices"])))
                self.assertTrue(i["explain"].strip())
        places = Counter(i["answer"] for i in EXAM["items"])
        self.assertLessEqual(max(places.values()), len(EXAM["items"]) // 2, "the right answer is too often in one place")

    def test_every_check_holds(self):
        for i in EXAM["items"]:
            with self.subTest(item=i["id"]):
                self.assertIn("assert", i["check"])
                out = subprocess.run([sys.executable, "-I", "-c", i["check"]], capture_output=True, text=True, timeout=20)
                self.assertEqual(out.returncode, 0, out.stderr)


if __name__ == "__main__":
    unittest.main()
