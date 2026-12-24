"""Checks for the write-it-yourself projects (content/projects/*): the blank file fails every
check, the reference solution passes them all, and each check belongs to exactly one step.

Run from the repo root:
    python3 -m unittest discover -s scripts/tests -v
"""

import json
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import yaml

REPO_ROOT = Path(__file__).resolve().parents[2]
PROJECTS = REPO_ROOT / "content" / "projects"
RUNNER = REPO_ROOT / "lib" / "runner"
FOLDERS = sorted(p for p in PROJECTS.iterdir() if (p / "project.yaml").exists())
STOPS = set(re.findall(r'^    id: "(\w+)"', (REPO_ROOT / "lib" / "arms" / "road.ts").read_text(), re.M))


def run(code_dir, tests_dir):
    """A fresh Python per run, with lab.py importable, as in the browser."""
    out = subprocess.run([sys.executable, str(RUNNER / "test_runner.py"), str(code_dir), str(tests_dir)],
                         capture_output=True, text=True, timeout=60)
    assert out.returncode == 0, out.stderr
    return json.loads(out.stdout)


class ProjectTests(unittest.TestCase):
    def test_there_is_a_project_for_every_module(self):
        stops = {yaml.safe_load((d / "project.yaml").read_text())["stop"] for d in FOLDERS}
        self.assertLessEqual(stops, STOPS)
        self.assertLessEqual({f"m{i}" for i in range(1, 12)}, stops)

    def test_shape(self):
        for d in FOLDERS:
            with self.subTest(project=d.name):
                p = yaml.safe_load((d / "project.yaml").read_text())
                self.assertEqual(p["id"], d.name)
                self.assertGreaterEqual(len(p["hints"]), 2)
                listed = [c for s in p["steps"] for c in s["checks"]]
                written = re.findall(r"^def (test_\w+)", (d / "tests" / "test_checks.py").read_text(), re.M)
                self.assertEqual(sorted(listed), sorted(written))
                names = lambda kind: sorted(f.name for f in (d / kind).glob("*.py"))
                self.assertEqual(names("starter"), names("solution"))
                for f in (d / "starter").glob("*.py"):
                    if f.name != p["file"]:
                        self.assertEqual(f.read_text(), (d / "solution" / f.name).read_text(), f.name)

    def test_the_file_starts_blank_and_every_check_fails(self):
        for d in FOLDERS:
            with self.subTest(project=d.name):
                p = yaml.safe_load((d / "project.yaml").read_text())
                self.assertNotRegex((d / "starter" / p["file"]).read_text(), r"(?m)^\s*(def|class) ")
                out = run(d / "starter", d / "tests")
                self.assertTrue(out["results"])
                for r in out["results"]:
                    self.assertEqual(r["status"], "fail", r)
                    self.assertIn("Not written yet", r["message"])

    def test_the_solution_passes_and_draws(self):
        for d in FOLDERS:
            with self.subTest(project=d.name):
                out = run(d / "solution", d / "tests")
                bad = [(r["name"], r["message"]) for r in out["results"] if r["status"] != "pass"]
                self.assertEqual(bad, [])
                self.assertEqual("viz" in out, d.name != "logbook")

    def test_every_playground_example_runs_and_draws(self):
        source = (REPO_ROOT / "lib" / "projects" / "examples.ts").read_text()
        programs = re.findall(r"code: `(.*?)`", source, re.S)
        self.assertGreaterEqual(len(programs), 4)
        for program in programs:
            with self.subTest(program=program[:40]), tempfile.TemporaryDirectory() as tmp:
                code, tests = Path(tmp, "code"), Path(tmp, "tests")
                code.mkdir()
                tests.mkdir()
                (code / "main.py").write_text(program)
                (tests / "test_play.py").write_text("def test_your_program():\n    import main\n")
                out = run(code, tests)
                self.assertTrue(out["passed"], out["results"])
                self.assertIn("viz", out)


if __name__ == "__main__":
    unittest.main()
