"""Tests for deep side floors (season.yaml `lesson: long`, `short_title`) in
scripts/validate_content.py, the 3D Lab viewer helpers in lib/runner/lab.py
(`viz.frames3d`, `viz.arm3d`), and the real Manipulators Module 1 floor.

Run from the repo root:
    python3 -m unittest discover -s scripts/tests -v
"""

import json
import math
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT / "scripts"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(REPO_ROOT / "lib" / "runner"))

import lab  # noqa: E402
import validate_content as vc  # noqa: E402
from test_runner_and_validator import make_ticket, write  # noqa: E402
from test_trace_and_bounty import SIDE_TICKET  # noqa: E402

FLOOR = "id: s41\ntitle: Deep\nintro: I\nchain: false\nrequires: s01-t01\n{extra}tickets: [t01]\n"

LONG_LESSON = """\
**A deep lesson**

**Two arrows stuck to the box**

Words.

**Where each arrow lands**

```text
R = [[cos θ, -sin θ], [sin θ, cos θ]]
```

**The corner at half a radian**

```python
import math
print(round(math.cos(0.5), 3))
# Output:
# 0.878
```

**Degrees into a radians function**

Units.

**Ask the AI's matrix where x goes**

Check one pose.
"""


class LongLessonTests(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        self.seasons = self.tmp / "seasons"
        write(self.seasons / "s01-a" / "season.yaml", "id: s01\ntitle: T\nintro: I\ntickets: [t01]\n")
        main = make_ticket(self.seasons / "s01-a" / "tickets", "t01", yaml_text=SIDE_TICKET.format(
            tid="s01-t01", title="Main", concept="numbers", extra=""))
        write(main / "concept.md", "**Numbers**\n\nShort.\n")

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def floor(self, lesson, extra="lesson: long\n"):
        write(self.seasons / "s41-deep" / "season.yaml", FLOOR.format(extra=extra))
        t = make_ticket(self.seasons / "s41-deep" / "tickets", "t01", yaml_text=SIDE_TICKET.format(
            tid="s41-t01", title="Deep 1", concept="numbers", extra="").replace("debugging", "robotics"))
        (t / "concept.md").write_text(lesson, encoding="utf-8")
        return vc.validate_content(self.tmp)

    def test_valid_long_lesson(self):
        report = self.floor(LONG_LESSON)
        self.assertEqual(report["s41-deep"], [])
        self.assertEqual(report["s41-deep/t01"], [])

    def test_long_lesson_may_exceed_the_short_limit_but_not_700(self):
        padding = "\n\n" + " ".join(["word"] * 400) + "\n"
        long_text = LONG_LESSON.replace("Words.", "Words." + padding)
        self.assertEqual(self.floor(long_text)["s41-deep/t01"], [])
        # The same lesson without `lesson: long` is too long for a 2-minute lesson.
        shutil.rmtree(self.seasons / "s41-deep")
        errors = self.floor(long_text, extra="")["s41-deep/t01"]
        self.assertTrue(any("at most 230 allowed" in e and "lesson: long" in e for e in errors), errors)
        shutil.rmtree(self.seasons / "s41-deep")
        too_long = LONG_LESSON.replace("Words.", "Words." + padding + padding)
        errors = self.floor(too_long)["s41-deep/t01"]
        self.assertTrue(any("at most 700 allowed" in e for e in errors), errors)

    def test_code_blocks_do_not_count_as_words(self):
        self.assertEqual(vc.lesson_words("one two\n```python\nx = 1 + 2 + 3\n```\nthree\n"), 3)

    def test_sections_are_required_in_order(self):
        # Five sections, each under its own heading line; the headings themselves are free.
        merged = LONG_LESSON.replace("**Degrees into a radians function**\n\n", "")
        errors = self.floor(merged)["s41-deep/t01"]
        self.assertTrue(any("needs at least 5 sections" in e and "found 4" in e for e in errors), errors)
        shutil.rmtree(self.seasons / "s41-deep")
        # The last section is the AI check: it has to be about checking an AI's version.
        no_ai = LONG_LESSON.replace("**Ask the AI's matrix where x goes**", "**One pose by hand**")
        errors = self.floor(no_ai)["s41-deep/t01"]
        self.assertTrue(any("last section must say how to check an AI's version" in e for e in errors), errors)
        shutil.rmtree(self.seasons / "s41-deep")
        # The worked example comes after the picture and the maths, not first.
        example = LONG_LESSON[LONG_LESSON.index("```python"):LONG_LESSON.index("**Degrees")]
        early = LONG_LESSON.replace(example, "").replace("Words.\n", "Words.\n\n" + example)
        errors = self.floor(early)["s41-deep/t01"]
        self.assertTrue(any("must come after the first two sections" in e for e in errors), errors)
        shutil.rmtree(self.seasons / "s41-deep")
        # A bold lead-in inside a paragraph ("**Units:** ...") is not a heading.
        inline = LONG_LESSON.replace("**Degrees into a radians function**\n\nUnits.", "**Units:** degrees into radians.")
        errors = self.floor(inline)["s41-deep/t01"]
        self.assertTrue(any("found 4" in e for e in errors), errors)

    def test_old_fixed_section_names_still_count_as_headings(self):
        old = LONG_LESSON
        for new, name in [("Two arrows stuck to the box", "Intuition"), ("Where each arrow lands", "The maths"),
                          ("The corner at half a radian", "Worked example"), ("Degrees into a radians function", "Watch out"),
                          ("Ask the AI's matrix where x goes", "AI check")]:
            old = old.replace(f"**{new}**", f"**{name}**")
        self.assertEqual(self.floor(old)["s41-deep/t01"], [])

    def test_worked_example_output_is_checked_by_running_it(self):
        errors = self.floor(LONG_LESSON.replace("# 0.878", "# 0.877"))["s41-deep/t01"]
        self.assertTrue(any("prints '0.878'" in e for e in errors), errors)

    def test_python_blocks_must_run(self):
        broken = LONG_LESSON.replace("print(round(math.cos(0.5), 3))", "print(round(math.cos(0.5), 3))\nprint(1 / 0)")
        errors = self.floor(broken)["s41-deep/t01"]
        self.assertTrue(any("does not run: ZeroDivisionError" in e for e in errors), errors)

    def test_a_worked_example_is_required(self):
        errors = self.floor(LONG_LESSON.replace("# Output:\n# 0.878\n", ""))["s41-deep/t01"]
        self.assertTrue(any("needs a worked example" in e for e in errors), errors)

    def test_lesson_option_values_and_where_it_is_allowed(self):
        errors = self.floor(LONG_LESSON, extra="lesson: huge\n")["s41-deep"]
        self.assertTrue(any("'lesson' must be one of" in e for e in errors), errors)
        season = self.seasons / "s01-a" / "season.yaml"
        season.write_text(season.read_text() + "lesson: long\n")
        report = vc.validate_content(self.tmp)
        self.assertTrue(any("only for side floors" in e for e in report["s01-a"]), report["s01-a"])

    def test_short_title(self):
        self.assertEqual(self.floor(LONG_LESSON, extra='lesson: long\nshort_title: "Deep · M1"\n')["s41-deep"], [])
        shutil.rmtree(self.seasons / "s41-deep")
        errors = self.floor(LONG_LESSON, extra=f'short_title: "{"x" * 50}"\n')["s41-deep"]
        self.assertTrue(any("'short_title' must be a short text" in e for e in errors), errors)


def T(R=((1, 0, 0), (0, 1, 0), (0, 0, 1)), p=(0, 0, 0)):
    return [list(R[0]) + [p[0]], list(R[1]) + [p[1]], list(R[2]) + [p[2]], [0, 0, 0, 1]]


def rot_z(a):
    c, s = math.cos(a), math.sin(a)
    return ((c, -s, 0), (s, c, 0), (0, 0, 1))


class Frames3DTests(unittest.TestCase):
    def setUp(self):
        lab.reset()

    def test_records_frames_as_top_three_rows(self):
        lab.viz.frames3d("box", [[T(), T(rot_z(i / 10), (0.5, 0, 0))] for i in range(11)], labels=["world", "box"],
                         target=T(rot_z(1.0), (0.5, 0, 0)), points=[(1, 0, 0, "bin")], lines=[((0, 0, 0), (0, 0, 1))], trail=-1)
        item = lab.collect()[0]
        self.assertEqual(item["kind"], "frames3d")
        self.assertEqual(item["style"], "frames")
        self.assertEqual(len(item["frames"]), 11)
        self.assertEqual(item["frames"][0][1], [1.0, -0.0, 0.0, 0.5, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0])
        self.assertEqual(item["links"], [[0, 1]])
        self.assertEqual(item["axes"], [True, True])
        self.assertEqual(item["trail"], 1)
        self.assertEqual(item["points"], [{"x": 1.0, "y": 0.0, "z": 0.0, "label": "bin"}])
        self.assertIn("pose", item["target"])
        self.assertFalse(item["bad_bottom"])
        json.dumps(item)

    def test_one_matrix_or_one_scene_is_one_frame(self):
        lab.viz.frames3d("one", T())
        lab.viz.frames3d("scene", [T(), T(p=(1, 0, 0))])
        one, scene = lab.collect()
        self.assertEqual(len(one["frames"]), 1)
        self.assertEqual(len(scene["frames"]), 1)
        self.assertEqual(len(scene["frames"][0]), 2)

    def test_bad_bottom_row_is_flagged_not_raised(self):
        transposed = [list(r) for r in zip(*T(p=(0.6, 0.2, 0.3)))]  # Byte's inverse
        lab.viz.frames3d("bad", [T(), transposed])
        self.assertTrue(lab.collect()[0]["bad_bottom"])

    def test_shape_errors_are_clear(self):
        with self.assertRaisesRegex(ValueError, "frame 0, transform 0 is not a 4x4 matrix"):
            lab.viz.frames3d("x", [[[1, 0], [0, 1]]])
        with self.assertRaisesRegex(ValueError, "frames is empty"):
            lab.viz.frames3d("x", [])

    def test_arm3d_composes_local_transforms(self):
        link = T(p=(0.5, 0, 0))
        lab.viz.arm3d([[T(rot_z(math.pi / 2)), link, link]])
        item = lab.collect()[0]
        self.assertEqual(item["style"], "arm")
        self.assertEqual(item["labels"], ["base", "joint 1", "joint 2", "gripper"])
        gripper = item["frames"][0][-1]
        self.assertAlmostEqual(gripper[3], 0.0, places=4)  # x
        self.assertAlmostEqual(gripper[7], 1.0, places=4)  # y: two 0.5 links, turned 90° about z
        self.assertEqual(item["axes"], [True, False, False, True])
        self.assertEqual(item["trail"], 3)

    def test_arm3d_can_draw_a_triad_on_every_joint(self):
        link = T(p=(0.5, 0, 0))
        lab.viz.arm3d([[link, link, link]], axes=True, name="all")
        lab.viz.arm3d([[link, link, link]], axes=[True, True], name="some")
        lab.viz.arm3d([[link, link, link]], axes=False, name="none")
        axes = [item["axes"] for item in lab.collect()]
        self.assertEqual(axes, [[True] * 4, [True, True, False, False], [False] * 4])
        # The default is unchanged: base and gripper only.
        lab.reset()
        lab.viz.arm3d([[link, link, link]])
        self.assertEqual(lab.collect()[0]["axes"], [True, False, False, True])

    def test_limits(self):
        many = [[T(p=(i / 1000, j, 0)) for j in range(lab.MAX_TRANSFORMS + 4)] for i in range(1000)]
        lab.viz.frames3d("many", many)
        item = lab.collect()[0]
        self.assertLessEqual(len(item["frames"]), lab.MAX_FRAMES)
        self.assertEqual(len(item["frames"][0]), lab.MAX_TRANSFORMS)
        self.assertTrue(item["truncated"])
        self.assertLessEqual(len(json.dumps(lab.collect())), lab.MAX_JSON)


class EllipsoidArrowTests(unittest.TestCase):
    """viz.frames3d / viz.arm3d(..., ellipsoids=..., arrows=...): manipulability and velocities."""

    ELL = {"center": (1, 0, 0.5), "axes": ((1, 0, 0), (0, 1, 0), (0, 0, 1)), "radii": (0.4, 0.2, 0.1), "label": "v"}

    def setUp(self):
        lab.reset()

    def test_static_ellipsoids_repeat_in_every_frame_axes_as_columns(self):
        turned = dict(self.ELL, axes=((0, -1, 0), (1, 0, 0), (0, 0, 1)))
        lab.viz.frames3d("e", [[T()] for _ in range(3)], ellipsoids=[turned], arrows=[{"start": (0, 0, 0), "vec": (0, 0, 1)}])
        item = lab.collect()[0]
        self.assertEqual(len(item["ellipsoids"]), 3)
        self.assertEqual(item["ellipsoids"][2][0]["axes"], [[0, 1, 0], [-1, 0, 0], [0, 0, 1]])  # columns
        self.assertEqual(item["ellipsoids"][0][0]["radii"], [0.4, 0.2, 0.1])
        self.assertEqual(item["arrows"][1], [{"start": [0, 0, 0], "vec": [0, 0, 1], "label": ""}])

    def test_per_frame_lists_and_none(self):
        lab.viz.arm3d([[T(p=(0.5, 0, 0))], [T(p=(0.6, 0, 0))]], ellipsoids=[[self.ELL], None],
                      arrows=[None, [{"start": (0, 0, 0), "vec": (1, 0, 0), "label": "v"}]])
        item = lab.collect()[0]
        self.assertEqual(item["style"], "arm")
        self.assertEqual([len(e) for e in item["ellipsoids"]], [1, 0])
        self.assertEqual([len(a) for a in item["arrows"]], [0, 1])

    def test_a_flat_ellipse_has_two_axes(self):
        lab.viz.frames3d("e", T(), ellipsoids=[{"center": (0, 0, 0), "axes": ((1, 0), (0, 0), (0, 1)), "radii": (0.3, 0.1)}])
        self.assertEqual(lab.collect()[0]["ellipsoids"][0][0]["axes"], [[1, 0, 0], [0, 0, 1]])

    def test_clear_errors(self):
        with self.assertRaisesRegex(ValueError, "missing radii"):
            lab.viz.frames3d("e", T(), ellipsoids=[{"center": (0, 0, 0), "axes": ((1, 0, 0),) * 3}])
        with self.assertRaisesRegex(ValueError, "non-negative radii"):
            lab.viz.frames3d("e", T(), ellipsoids=[dict(self.ELL, radii=(1, -1, 0))])
        with self.assertRaisesRegex(ValueError, "finite"):
            lab.viz.frames3d("e", T(), ellipsoids=[dict(self.ELL, radii=(1, float("nan"), 0))])
        with self.assertRaisesRegex(ValueError, "3 rows"):
            lab.viz.frames3d("e", T(), ellipsoids=[dict(self.ELL, axes=((1, 0, 0), (0, 1, 0)))])
        with self.assertRaisesRegex(ValueError, "one list"):
            lab.viz.frames3d("e", [[T()], [T()]], ellipsoids=[[self.ELL]])
        with self.assertRaisesRegex(ValueError, "start"):
            lab.viz.frames3d("e", T(), arrows=[{"vec": (1, 0, 0)}])

    def test_caps_and_thinning_stay_in_step_with_the_frames(self):
        n = lab.MAX_FRAMES + 50
        lab.viz.frames3d("e", [[T(p=(i / n, 0, 0))] for i in range(n)],
                         ellipsoids=[[dict(self.ELL, radii=(i, 0.2, 0.1))] * 9 for i in range(n)],
                         arrows=[[{"start": (0, 0, 0), "vec": (i, 0, 0)}] * 20 for i in range(n)])
        item = lab.collect()[0]
        self.assertEqual(len(item["ellipsoids"]), len(item["frames"]))
        self.assertEqual(len(item["arrows"]), len(item["frames"]))
        self.assertEqual(len(item["ellipsoids"][0]), lab.MAX_ELLIPSOIDS)
        self.assertEqual(len(item["arrows"][0]), lab.MAX_ARROWS)
        for f, e in zip(item["frames"], item["ellipsoids"]):  # frame k's x position and radius both say k
            self.assertAlmostEqual(f[0][3] * n, e[0]["radii"][0], places=0)
        self.assertLessEqual(len(json.dumps(lab.collect())), lab.MAX_JSON)

    def test_log_charts_keep_small_values(self):
        lab.viz.chart("err", [0, 1, 2], [0.26, 4.2e-8, 2.2e-15], log=True)
        lab.viz.chart("err", [0, 1, 2], [0.3, 1.23456e-9, 0.0])  # a second line on the same log chart
        lab.viz.chart("lin", [0, 1], [0.123456, 4.2e-8])
        items = {i["name"]: i for i in lab.collect()}
        self.assertEqual(items["err"]["series"][0]["ys"], [0.26, 4.2e-8, 2.2e-15])
        self.assertEqual(items["err"]["series"][1]["ys"], [0.3, 1.235e-9, 0.0])
        self.assertEqual(items["lin"]["series"][0]["ys"], [0.1235, 0.0])  # linear charts: unchanged

    def test_without_them_nothing_changes(self):
        lab.viz.frames3d("e", T())
        self.assertNotIn("ellipsoids", lab.collect()[0])
        self.assertNotIn("arrows", lab.collect()[0])


class RealManipulatorsM1Tests(unittest.TestCase):
    """The real Module 1 floor: 10 lesson tickets and a concept check, opened by the end of Season 1."""

    SEASON = REPO_ROOT / "content" / "seasons" / "s41-manipulators-m1"

    def test_floor(self):
        import yaml

        season = yaml.safe_load((self.SEASON / "season.yaml").read_text())
        self.assertIs(season["chain"], False)
        self.assertEqual(season["requires_any"], ["s01-t10", "s39-t06"])  # Season 1, or the Python bridge
        self.assertEqual(season["lesson"], "long")
        self.assertEqual(season["short_title"], "Manipulators · M1")
        self.assertEqual(len(season["tickets"]), 11)
        concepts, right, total, why, formats = set(), 0, 0, 0, 0
        for name in season["tickets"]:
            t = self.SEASON / "tickets" / name
            meta = yaml.safe_load((t / "ticket.yaml").read_text())
            concepts.add(meta["new_concept"])
            self.assertGreaterEqual(len(yaml.safe_load((t / "questions.yaml").read_text())["questions"]), 3, name)
            words = vc.lesson_words((t / "concept.md").read_text())
            self.assertGreater(words, 300, f"{name}: a deep lesson, got {words} words")
            if (t / "byte.yaml").is_file():
                sug = yaml.safe_load((t / "byte.yaml").read_text())["suggestion"]
                total += 1
                right += sug["correct"]
                why += "why" in sug
            formats += (t / "formats.yaml").is_file()
        self.assertEqual(len(concepts), 11)
        self.assertGreaterEqual(total, 5)
        self.assertTrue(0.55 <= right / total <= 0.65, (right, total))
        self.assertGreaterEqual(why, 3)
        self.assertGreaterEqual(formats, 8)
        report = vc.validate_content(REPO_ROOT / "content")
        floor = {k: v for k, v in report.items() if k.startswith("s41-manipulators-m1")}
        self.assertEqual(len(floor), 12)
        self.assertTrue(all(v == [] for v in floor.values()), floor)

    def test_every_code_ticket_draws_in_3d(self):
        for t in sorted((self.SEASON / "tickets").iterdir()):
            if not (t / "tests").is_dir():
                continue
            for folder in ("starter", "solution"):
                result = vc.run_ticket_tests(t / folder, t / "tests")
                kinds = {item["kind"] for item in result.get("viz", [])}
                self.assertIn("frames3d", kinds, f"{t.name}/{folder} drew no 3D frames")
                self.assertLess(len(json.dumps(result["viz"])), lab.MAX_JSON)


class RealManipulatorsM2Tests(unittest.TestCase):
    """The real Module 2 floor (forward kinematics): opens after Module 1's last ticket."""

    SEASON = REPO_ROOT / "content" / "seasons" / "s42-manipulators-m2"

    def test_floor(self):
        import yaml

        season = yaml.safe_load((self.SEASON / "season.yaml").read_text())
        self.assertIs(season["chain"], False)
        self.assertEqual(season["requires"], "s41-t11")  # a SIDE FLOOR's ticket: modules open in sequence
        self.assertEqual(season["lesson"], "long")
        self.assertEqual(season["icon"], "🦾")
        self.assertEqual(season["short_title"], "Manipulators · M2")
        self.assertEqual(len(season["tickets"]), 11)
        concepts, right, total, why, formats, questions, longest = set(), 0, 0, 0, 0, 0, 0
        for name in season["tickets"]:
            t = self.SEASON / "tickets" / name
            meta = yaml.safe_load((t / "ticket.yaml").read_text())
            concepts.add(meta["new_concept"])
            qs = yaml.safe_load((t / "questions.yaml").read_text())["questions"]
            self.assertGreaterEqual(len(qs), 3, name)
            for q in qs:
                questions += 1
                lens = [len(c) for c in q["choices"]]
                longest += lens[q["answer"]] > max(n for i, n in enumerate(lens) if i != q["answer"])
            words = vc.lesson_words((t / "concept.md").read_text())
            self.assertGreater(words, 300, f"{name}: a deep lesson, got {words} words")
            self.assertEqual(len(vc.read_hints(t / "hints.md")), 3, name)
            if (t / "byte.yaml").is_file():
                sug = yaml.safe_load((t / "byte.yaml").read_text())["suggestion"]
                total += 1
                right += sug["correct"]
                why += "why" in sug
            formats += (t / "formats.yaml").is_file()
        self.assertEqual(len(concepts), 11)
        self.assertGreaterEqual(total, 6)
        self.assertTrue(0.55 <= right / total <= 0.65, (right, total))
        self.assertGreaterEqual(why, 3)
        self.assertGreaterEqual(formats, 8)
        self.assertLessEqual(longest, questions // 4, "the right answer is too often the longest choice")
        report = vc.validate_content(REPO_ROOT / "content")
        floor = {k: v for k, v in report.items() if k.startswith("s42-manipulators-m2")}
        self.assertEqual(len(floor), 12)
        self.assertTrue(all(v == [] for v in floor.values()), floor)

    def test_starts_from_module_1s_rigid_package(self):
        m1 = REPO_ROOT / "content" / "seasons" / "s41-manipulators-m1" / "tickets" / "t11-concept-check" / "starter" / "rigid"
        m2 = self.SEASON / "tickets" / "t01-what-is-a-joint" / "starter" / "rigid"
        for f in sorted(m1.glob("*.py")):
            self.assertEqual((m2 / f.name).read_text(), f.read_text(), f.name)

    def test_every_code_ticket_draws_the_arm_with_a_frame_on_every_joint(self):
        for t in sorted((self.SEASON / "tickets").iterdir()):
            if not (t / "tests").is_dir():
                continue
            for folder in ("starter", "solution"):
                result = vc.run_ticket_tests(t / folder, t / "tests")
                arms = [item for item in result.get("viz", []) if item["kind"] == "frames3d" and item["style"] == "arm"]
                self.assertTrue(arms, f"{t.name}/{folder} drew no 3D arm")
                for arm in arms:
                    self.assertTrue(all(arm["axes"][:len(arm["frames"][0])]), f"{t.name}: every joint frame gets a triad")
                self.assertLess(len(json.dumps(result["viz"])), lab.MAX_JSON)

    def test_the_ur5e_ticket_draws_six_joint_frames(self):
        t = self.SEASON / "tickets" / "t06-the-ur5e"
        result = vc.run_ticket_tests(t / "solution", t / "tests")
        arm = next(item for item in result["viz"] if item["kind"] == "frames3d")
        self.assertEqual(len(arm["frames"][0]), 7)  # the base + six DH frames
        self.assertEqual(arm["labels"][-1], "flange (frame 6)")
        home = arm["frames"][0][-1]  # the animation starts at home: the flange's position
        self.assertAlmostEqual(home[3], -0.8172, places=4)
        self.assertAlmostEqual(home[7], -0.2329, places=4)


class _RealModuleChecks:
    """Shared checks for the real Module 3 to 8 floors (mixin: set SEASON, REQUIRES, SHORT, PREVIOUS)."""

    SEASON = None
    REQUIRES = SHORT = PREVIOUS = PACKAGES = None

    def test_floor(self):
        import yaml

        season = yaml.safe_load((self.SEASON / "season.yaml").read_text())
        self.assertIs(season["chain"], False)
        self.assertEqual(season["requires"], self.REQUIRES)  # the previous module's last ticket: in sequence
        self.assertEqual(season["lesson"], "long")
        self.assertEqual(season["icon"], "🦾")
        self.assertEqual(season["short_title"], self.SHORT)
        self.assertEqual(len(season["tickets"]), 10)
        concepts, right, total, why, partial, formats, questions, longest = set(), 0, 0, 0, 0, 0, 0, 0
        for name in season["tickets"]:
            t = self.SEASON / "tickets" / name
            meta = yaml.safe_load((t / "ticket.yaml").read_text())
            concepts.add(meta["new_concept"])
            qs = yaml.safe_load((t / "questions.yaml").read_text())["questions"]
            self.assertGreaterEqual(len(qs), 3, name)
            for q in qs:
                questions += 1
                lens = [len(c) for c in q["choices"]]
                longest += lens[q["answer"]] > max(n for i, n in enumerate(lens) if i != q["answer"])
            words = vc.lesson_words((t / "concept.md").read_text())
            self.assertGreater(words, 300, f"{name}: a deep lesson, got {words} words")
            self.assertEqual(len(vc.read_hints(t / "hints.md")), 3, name)
            if (t / "byte.yaml").is_file():
                sug = yaml.safe_load((t / "byte.yaml").read_text())["suggestion"]
                total += 1
                right += sug["correct"]
                why += "why" in sug
                partial += bool(sug.get("partial"))
            formats += (t / "formats.yaml").is_file()
        self.assertEqual(len(concepts), 10)
        self.assertGreaterEqual(total, 6)
        self.assertTrue(0.55 <= right / total <= 0.65, (right, total))
        self.assertGreaterEqual(why, 3)
        self.assertGreaterEqual(partial, 1)
        self.assertGreaterEqual(formats, 8)
        self.assertLessEqual(longest, questions // 4, "the right answer is too often the longest choice")
        report = vc.validate_content(REPO_ROOT / "content")
        floor = {k: v for k, v in report.items() if k.startswith(self.SEASON.name)}
        self.assertEqual(len(floor), 11)
        self.assertTrue(all(v == [] for v in floor.values()), floor)

    def test_starts_from_the_previous_modules_code(self):
        prev = self.PREVIOUS / "starter"
        first = self.SEASON / "tickets" / sorted(p.name for p in (self.SEASON / "tickets").iterdir())[0] / "starter"
        for package in self.PACKAGES:
            for f in sorted((prev / package).glob("*.py")):
                self.assertEqual((first / package / f.name).read_text(), f.read_text(), f"{package}/{f.name}")

    def viz_of(self, ticket, folder="solution"):
        t = self.SEASON / "tickets" / ticket
        return vc.run_ticket_tests(t / folder, t / "tests").get("viz", [])

    def test_every_code_ticket_draws_the_arm_in_3d(self):
        for t in sorted((self.SEASON / "tickets").iterdir()):
            if not (t / "tests").is_dir():
                continue
            for folder in ("starter", "solution"):
                viz = self.viz_of(t.name, folder)
                arms = [item for item in viz if item["kind"] == "frames3d" and item["style"] == "arm"]
                self.assertTrue(arms, f"{t.name}/{folder} drew no 3D arm")
                self.assertLess(len(json.dumps(viz)), lab.MAX_JSON)


class RealManipulatorsM3Tests(_RealModuleChecks, unittest.TestCase):
    """The real Module 3 floor (velocity kinematics): opens after Module 2's last ticket."""

    SEASON = REPO_ROOT / "content" / "seasons" / "s43-manipulators-m3"
    REQUIRES, SHORT = "s42-t11", "Manipulators · M3"
    PREVIOUS = REPO_ROOT / "content" / "seasons" / "s42-manipulators-m2" / "tickets" / "t11-concept-check"
    PACKAGES = ("rigid", "kin")

    def test_velocities_and_ellipsoids_are_drawn(self):
        for ticket in ("t01-how-fast-is-the-gripper", "t02-the-two-link-jacobian", "t04-the-ur5e-jacobian", "t08-forces-through-the-jacobian"):
            arm = next(i for i in self.viz_of(ticket) if i["kind"] == "frames3d")
            self.assertTrue(all(arm["arrows"]), f"{ticket}: an arrow in every frame")
        arm = next(i for i in self.viz_of("t07-manipulability") if i["kind"] == "frames3d")
        radii = [frame[0]["radii"] for frame in arm["ellipsoids"]]
        self.assertGreater(min(radii[0]), 0.01, "bent elbow: a round-ish ellipsoid")
        self.assertLess(min(radii[-1]), 0.005, "stretched out: the ellipsoid goes flat")
        self.assertEqual(len(arm["ellipsoids"]), len(arm["frames"]))


class RealManipulatorsM4Tests(_RealModuleChecks, unittest.TestCase):
    """The real Module 4 floor (inverse kinematics): opens after Module 3's last ticket."""

    SEASON = REPO_ROOT / "content" / "seasons" / "s44-manipulators-m4"
    REQUIRES, SHORT = "s43-t10", "Manipulators · M4"
    PREVIOUS = REPO_ROOT / "content" / "seasons" / "s43-manipulators-m3" / "tickets" / "t10-concept-check"
    PACKAGES = ("rigid", "kin", "vel")

    def test_newton_converges_frame_by_frame(self):
        viz = self.viz_of("t05-newton-raphson")
        chart = next(i for i in viz if i["kind"] == "chart")
        errors = chart["series"][0]["ys"]
        self.assertGreater(errors[0], 0.1)
        self.assertLess(errors[-1], 1e-6)
        arm = next(i for i in viz if i["kind"] == "frames3d")
        self.assertEqual(len(arm["frames"]), 6 * len(errors), "six animation frames per Newton iterate")

    def test_damping_settles_at_the_edge(self):
        for ticket in ("t07-damped-least-squares", "t09-edge-of-reach"):
            arm = next(i for i in self.viz_of(ticket) if i["kind"] == "frames3d")
            self.assertTrue(all(len(e) == 1 for e in arm["ellipsoids"]), f"{ticket}: the velocity ellipsoid in every frame")


class RealManipulatorsM5Tests(_RealModuleChecks, unittest.TestCase):
    """The real Module 5 floor (trajectories): opens after Module 4's last ticket."""

    SEASON = REPO_ROOT / "content" / "seasons" / "s45-manipulators-m5"
    REQUIRES, SHORT = "s44-t10", "Manipulators · M5"
    PREVIOUS = REPO_ROOT / "content" / "seasons" / "s44-manipulators-m4" / "tickets" / "t10-concept-check"
    PACKAGES = ("rigid", "kin", "vel", "ik")

    def chart_of(self, ticket, folder="solution"):
        return next(i for i in self.viz_of(ticket, folder) if i["kind"] == "chart")

    def test_the_straight_line_is_straight_and_the_joint_move_is_not(self):
        line, joint = (max(s["ys"]) for s in self.chart_of("t07-a-straight-line")["series"])
        self.assertLess(line, 0.001)  # cm
        self.assertGreater(joint, 8)

    def test_the_slowed_move_just_touches_the_limit(self):
        planned, slowed = (max(s["ys"]) for s in self.chart_of("t08-past-the-base")["series"])
        self.assertGreater(planned, 4)
        self.assertAlmostEqual(slowed, 1.0, places=2)
        still_too_fast = max(self.chart_of("t08-past-the-base", "starter")["series"][1]["ys"])
        self.assertGreater(still_too_fast, 1.5)

    def test_joint_1_carries_on_past_180_degrees(self):
        def biggest_step(folder):
            ys = self.chart_of("t09-the-long-way-round", folder)["series"][0]["ys"]
            return max(abs(b - a) for a, b in zip(ys, ys[1:]))

        self.assertLess(biggest_step("solution"), 5)
        self.assertGreater(biggest_step("starter"), 40)


class RealManipulatorsM6Tests(_RealModuleChecks, unittest.TestCase):
    """The real Module 6 floor (dynamics): opens after Module 5's last ticket."""

    SEASON = REPO_ROOT / "content" / "seasons" / "s46-manipulators-m6"
    REQUIRES, SHORT = "s45-t10", "Manipulators · M6"
    PREVIOUS = REPO_ROOT / "content" / "seasons" / "s45-manipulators-m5" / "tickets" / "t10-concept-check"
    PACKAGES = ("rigid", "kin", "vel", "ik", "traj")

    def chart_of(self, ticket, folder="solution"):
        return next(i for i in self.viz_of(ticket, folder) if i["kind"] == "chart")

    def test_the_two_curves_agree_only_once_the_ticket_is_solved(self):
        for ticket in ("t01-holding-still", "t02-the-folded-arm", "t03-the-mass-matrix", "t04-a-missing-two"):
            def gap(folder):
                yours, measured = (s["ys"] for s in self.chart_of(ticket, folder)["series"])
                return max(abs(a - b) for a, b in zip(yours, measured))

            self.assertLess(gap("solution"), 0.001, ticket)
            self.assertGreater(gap("starter"), 0.02, ticket)

    def test_the_slowed_move_comes_right_up_to_the_motor_limit(self):
        chart = self.chart_of("t05-slow-down-to-lift")
        fast, slowed = (max(s["ys"]) for s in chart["series"])
        self.assertGreater(fast, 2 * chart["hline"])
        self.assertTrue(0.98 * chart["hline"] < slowed <= chart["hline"] + 1e-3, slowed)

    def test_the_ur5e_has_a_positive_shoulder_inertia(self):
        self.assertGreater(min(self.chart_of("t07-ask-one-joint-at-a-time")["series"][0]["ys"]), 1)
        self.assertLess(min(self.chart_of("t07-ask-one-joint-at-a-time", "starter")["series"][0]["ys"]), -50)

    def test_energy_is_kept_without_motors(self):
        for ticket, limit in (("t08-motors-off", 0.15), ("t09-energy-from-nowhere", 0.2)):
            def drift(folder):
                ys = self.chart_of(ticket, folder)["series"][0]["ys"]
                return max(abs(y - ys[0]) for y in ys)

            self.assertLess(drift("solution"), limit, ticket)
            self.assertGreater(drift("starter"), 3, ticket)


class RealManipulatorsM7Tests(_RealModuleChecks, unittest.TestCase):
    """The real Module 7 floor (control): opens after Module 6's last ticket."""

    SEASON = REPO_ROOT / "content" / "seasons" / "s47-manipulators-m7"
    REQUIRES, SHORT = "s46-t10", "Manipulators · M7"
    PREVIOUS = REPO_ROOT / "content" / "seasons" / "s46-manipulators-m6" / "tickets" / "t10-concept-check"
    PACKAGES = ("rigid", "kin", "vel", "ik", "traj", "dyn")

    def chart_of(self, ticket, folder="solution"):
        return next(i for i in self.viz_of(ticket, folder) if i["kind"] == "chart")

    def curve(self, ticket, folder="solution", series=0):
        return self.chart_of(ticket, folder)["series"][series]["ys"]

    def test_no_run_past_the_goal_once_solved(self):
        for ticket, ok, bad in (("t01-spring-and-damper", 0.06, 0.3), ("t05-the-sum-that-kept-growing", 0.15, 0.5)):
            past = {f: max(self.curve(ticket, f)) - self.chart_of(ticket, f)["hline"] for f in ("starter", "solution")}
            self.assertLess(past["solution"], ok, ticket)
            self.assertGreater(past["starter"], bad, ticket)

    def test_the_predicted_sag_is_where_the_arm_stops(self):
        for folder, close in (("solution", True), ("starter", False)):
            chart = self.chart_of("t02-why-it-sags", folder)
            self.assertEqual(abs(chart["series"][0]["ys"][-1] - chart["hline"]) < 0.005, close, folder)

    def test_the_arm_ends_on_its_goal_with_its_weight_carried(self):
        self.assertLess(abs(self.curve("t03-carry-your-own-weight")[-1]), 0.001)
        self.assertGreater(abs(self.curve("t03-carry-your-own-weight", "starter")[-1]), 0.1)

    def test_the_tracking_error_stays_tiny_without_a_push(self):
        # The elbow starts on its plan. Without the plan's acceleration it is pulled off.
        self.assertLess(max(map(abs, self.curve("t06-follow-the-plan", series=1))), 0.002)
        self.assertGreater(max(map(abs, self.curve("t06-follow-the-plan", "starter", series=1))), 0.02)

    def test_the_push_on_the_lid_stays_near_ten_newtons(self):
        late = lambda folder: self.curve("t08-the-sloping-lid", folder)[-40:]
        self.assertTrue(all(9 < f < 11 for f in late("solution")))
        self.assertGreater(max(late("starter")), 12)

    def test_the_elbow_shakes_only_with_the_shared_gains(self):
        def flips(folder):
            late = self.curve("t09-the-shaking-elbow", folder)[-30:]
            return sum(a * b < 0 for a, b in zip(late, late[1:]))

        self.assertEqual(flips("solution"), 0)
        self.assertGreater(flips("starter"), 10)


class RealManipulatorsM8Tests(_RealModuleChecks, unittest.TestCase):
    """The real Module 8 floor (grasping): opens after Module 7's last ticket."""

    SEASON = REPO_ROOT / "content" / "seasons" / "s48-manipulators-m8"
    REQUIRES, SHORT = "s47-t10", "Manipulators · M8"
    PREVIOUS = REPO_ROOT / "content" / "seasons" / "s47-manipulators-m7" / "tickets" / "t10-concept-check"
    PACKAGES = ("rigid", "kin", "vel", "ik", "traj", "dyn", "ctrl")

    def charts_of(self, ticket, folder="solution"):
        return [i for i in self.viz_of(ticket, folder) if i["kind"] == "chart"]

    def curves(self, ticket, folder="solution"):
        return [s["ys"] for s in self.charts_of(ticket, folder)[0]["series"]]

    def test_yours_meets_the_measured_curve_only_once_solved(self):
        # t07's second curve samples directions coarsely, so it lies up to 0.03 above the exact one.
        for ticket, close in (("t01-the-finger-slips", 0.001), ("t03-a-turn-from-nowhere", 0.001), ("t05-the-wedge", 0.001), ("t07-how-good-is-good", 0.03)):
            def gap(folder):
                yours, measured = self.curves(ticket, folder)[:2]
                return max(abs(a - b) for a, b in zip(yours, measured))

            self.assertLess(gap("solution"), close, ticket)
            self.assertGreater(gap("starter"), 0.1, ticket)

    def test_the_box_comes_along_only_with_enough_grip(self):
        for ticket in ("t02-lost-on-the-way-up", "t09-lifted-too-soon"):
            def lost(folder):
                gripper, box = self.curves(ticket, folder)
                return max(g - b for g, b in zip(gripper, box))

            top = {folder: max(self.curves(ticket, folder)[1]) for folder in ("starter", "solution")}
            self.assertGreater(top["solution"], 0.3, ticket)
            self.assertLess(top["starter"], 0.2, ticket)
            self.assertGreater(lost("starter"), 0.15, ticket)

    def test_finger_two_presses_as_hard_as_friction_asks(self):
        push, need = self.curves("t04-squeeze-while-you-carry")
        self.assertTrue(all(p >= n - 1e-3 for p, n in zip(push, need)))
        push, need = self.curves("t04-squeeze-while-you-carry", "starter")
        self.assertTrue(all(p < n for p, n in zip(push, need)))

    def test_the_closure_verdicts(self):
        self.assertEqual(self.curves("t06-three-fingers-on-top")[0], [1, 0, 0, 0, 1])
        self.assertEqual(self.curves("t06-three-fingers-on-top", "starter")[0], [1] * 5)

    def test_the_wrist_never_turns_more_than_45_degrees(self):
        self.assertLessEqual(max(self.curves("t08-the-long-way-to-turn")[0]), 45.001)
        self.assertGreater(max(self.curves("t08-the-long-way-to-turn", "starter")[0]), 200)


if __name__ == "__main__":
    unittest.main()
