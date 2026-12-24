"""The deploy workflow must run every check before it publishes anything, and pull requests run the same checks.

Run from the repo root:
    python3 -m unittest discover -s scripts/tests -v
"""

import unittest
from pathlib import Path

import yaml

WORKFLOWS = Path(__file__).resolve().parents[2] / ".github" / "workflows"


def run_lines(job):
    """Every shell line the job runs, in order."""
    lines = []
    for step in job["steps"]:
        lines += [line.strip() for line in str(step.get("run", "")).splitlines() if line.strip()]
    return lines


class DeployWorkflowTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.wf = yaml.safe_load((WORKFLOWS / "deploy.yml").read_text(encoding="utf-8"))
        cls.test_wf = yaml.safe_load((WORKFLOWS / "test.yml").read_text(encoding="utf-8"))
        # deploy.yml's test job is the whole of test.yml.
        cls.jobs = {**cls.wf["jobs"], "test": cls.test_wf["jobs"]["test"]}

    def test_deploy_waits_for_build_and_build_waits_for_tests(self):
        self.assertEqual(self.jobs["deploy"]["needs"], "build")
        self.assertEqual(self.jobs["build"]["needs"], "test")

    def test_a_new_merge_waits_for_the_running_deploy(self):
        self.assertEqual(self.wf["concurrency"], {"group": "pages", "cancel-in-progress": False})

    def test_deploys_and_pull_requests_run_the_same_checks(self):
        self.assertEqual(self.wf["jobs"]["test"], {"uses": "./.github/workflows/test.yml"})
        on = self.test_wf[True]  # YAML 1.1 reads the key `on` as true
        self.assertIn("pull_request", on)
        self.assertIn("workflow_call", on)
        self.assertEqual(self.test_wf["permissions"], {"contents": "read"})

    def test_the_test_job_runs_every_check(self):
        lines = run_lines(self.jobs["test"])
        for cmd in [
            "npm ci",
            "python3 scripts/validate_content.py",
            "python3 -m unittest discover -s scripts/tests",
            "npm run test:unit",
            "npx next typegen",
            "npx tsc --noEmit",
            "npx eslint .",
            "npm run build",
            "npx playwright install --with-deps chromium",
            "npm run e2e",
        ]:
            self.assertIn(cmd, lines)

    def test_typegen_runs_before_tsc_and_build_before_e2e(self):
        lines = run_lines(self.jobs["test"])
        self.assertLess(lines.index("npx next typegen"), lines.index("npx tsc --noEmit"))
        self.assertLess(lines.index("npm run build"), lines.index("npm run e2e"))
        self.assertLess(lines.index("npx playwright install --with-deps chromium"), lines.index("npm run e2e"))

    def test_e2e_serves_the_out_it_just_built(self):
        e2e = next(s for s in self.jobs["test"]["steps"] if s.get("run") == "npm run e2e")
        self.assertEqual(str(e2e["env"]["E2E_SKIP_BUILD"]), "1")
        self.assertNotIn("E2E_ALLOW_STALE_OUT", str(self.wf) + str(self.test_wf))

    def test_ci_requires_the_self_hosted_pyodide_packages(self):
        self.assertEqual(str(self.jobs["test"]["env"]["PYODIDE_PACKAGES_REQUIRED"]), "1")
        build = next(s for s in self.jobs["build"]["steps"] if s.get("run") == "npm run build")
        self.assertEqual(str(build["env"]["PYODIDE_PACKAGES_REQUIRED"]), "1")

    def test_action_versions_are_unchanged(self):
        uses = {s["uses"] for job in self.jobs.values() for s in job["steps"] if "uses" in s}
        self.assertEqual(uses, {"actions/checkout@v7", "actions/setup-node@v7",
                                "actions/upload-pages-artifact@v5", "actions/deploy-pages@v5"})


if __name__ == "__main__":
    unittest.main()
