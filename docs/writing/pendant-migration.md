# Pendant migration checklist

Every place the repo still speaks as Orbit Orders, and the order to change it in. The target is `world.md`, `cast.md` and the glossary in `style-guide.md`. Nothing on this list has been changed yet.

## How the counts were made

A regex over the working tree (not `node_modules`, `.next`, `.git`, `docs/writing/`), case-insensitive for the food words, whole words throughout:

- **Food / Orbit:** Orbit, #orbit-team, food, restaurant, pizza, delivery, rider, kitchen, chef, Noodle Nook, Forno, coupon, checkout, burger, menu item.
- **Retiring cast:** Maya, Leo, Priya, Ravi, Sofia, Kavya, Ana, Jonas, McKenzie, Grabby, Grabby-6.
- **Carry-over cast:** Rosa, Sam. They stay, but their lines are set at Orbit Orders and need checking.
- **Old ranks:** Intern, Trusted Intern, Junior Developer, Senior Developer (titles only; the ids `intern`, `junior`, `mid`, `senior` stay, and so do ticket `level:` values).

"Hits" is matches, not lines. Known false positives are left out of the tables below: the orbit camera in `components/Frames3DView.tsx`, `components/LabViewer.tsx`, `lib/lab/view3d.ts`, `lib/__tests__/view3d.test.ts` and `e2e/manipulators-m1.spec.ts`; `actions/checkout` in `.github/workflows/deploy.yml`; "Ana" as the learner's name in test fixtures (`lib/__tests__/teacher.test.ts`, `skillsCheck.test.ts`, `rules.test.ts`, `e2e/backup.spec.ts`, `teacher.spec.ts`, `final.spec.ts`); the `intern` level id in `lib/content/types.ts`, `e2e/play.ts` and `rules.test.ts`.

## Counts by area

| Area | Files | Hits | What it is |
|---|---|---|---|
| Content: beginner seasons s01 to s05 | 684 | 2,559 | The whole Python story and its codebase. Separate rewrite |
| Content: robotics s39 to s44 | 631 | 893 | Stories, intros, and "Grabby" in code comments |
| Content: Bug Bounty s50 | 23 | 53 | Food-domain modules and stories |
| Content: final s99 | 4 | 6 | Loyalty points service, Maya's absence |
| Content: warm-ups | 13 of 51 | 37 | |
| Content: skills check | 1 | 11 | `content/assessment/skills-check.yaml` |
| lib copy (non-test) | 7 | 63 | |
| lib unit tests | 5 | 17 | |
| components copy | 18 | 69 | |
| app (page metadata, CSS) | 11 | 12 | |
| public | 1 | 1 | `og.svg` |
| scripts (validator and its tests) | 7 | 20 | |
| e2e | 3 | 12 | |
| README | 1 | 21 | |
| docs (outside `docs/writing/`) | 10 | 80 | |

### Content seasons

| Season | Files hit | Hits | Stories hit | Code and test files hit |
|---|---|---|---|---|
| s01 Your First Week | 76 | 215 | 10 of 10 | 50 |
| s02 Week Two | 74 | 300 | 5 of 5 | 52 |
| s03 Month One | 139 | 558 | 6 of 6 | 116 |
| s04 Month Two | 147 | 591 | 5 of 5 | 127 |
| s05 Month Three | 248 | 895 | 6 of 6 | 225 |
| s39 Python for Robotics | 47 | 86 | 6 of 6 | 36 |
| s40 Robotics Lab | 115 | 187 | 8 of 8 | 92 |
| s41 Module 1, rigid-body motion | 63 | 82 | 11 of 11 | 49 |
| s42 Module 2, forward kinematics | 104 | 139 | 11 of 11 | 89 |
| s43 Module 3, velocity kinematics | 133 | 180 | 10 of 10 | 119 |
| s44 Module 4, inverse kinematics | 169 | 219 | 10 of 10 | 157 |
| s50 Bug Bounty | 23 | 53 | 8 of 8 | 9 |
| s99 Byte's Week Alone | 4 | 6 | 3 of 3 | 0 |

Every season's `season.yaml` intro is hit. In s41 to s44 most code hits are "Grabby" (431) and "Grabby-6" (88) in docstrings and comments of `rigid/`, `kin/`, `vel/`, `ik/`. Across all seasons: Maya appears in 36 stories, Grabby in 36, Leo in 12, Priya in 7, Kavya, Sofia and Ravi in 3 each, Rosa in 54. There are 69 `byte.yaml` files; Byte keeps its name, so they change only where a pitch mentions the old world.

### lib

| File | Hits | Change |
|---|---|---|
| `lib/game/teamChat.ts` | 39 | All 159 lines: #second-floor, Lakshmi, Senthil, Dev, Farah, Sam, Byte. The validator reads it |
| `lib/game/rules.ts` | 15 | `RANKS` titles and icons only; leaderboard rows (Maya, Leo, Priya to Lakshmi, Senthil, Dev); `FICTIONAL_NOTE`; comments |
| `lib/game/tracks.ts` | 3 | `trackBlurb` and the header comment |
| `lib/debugger/timeline.ts` | 2 | A pizza example in a comment |
| `lib/runner/lab.py` | 2 | Grabby in docstrings |
| `lib/game/juice.ts` | 1 | "Maya's write-up" |
| `lib/lab/viz.ts` | 1 | Grabby in a comment |
| `lib/content/types.ts` | 0 | Listed so nobody renames the `Level` ids |
| Tests: `fun.test.ts` 8, `timeline.test.ts` 3, `tracks.test.ts` 3, `formats.test.ts` 2, `profile.test.ts` 1 | 17 | Change with the file they test |

### components and app

| File | Hits | Change |
|---|---|---|
| `components/AppPreview.tsx` | 16 | The Orbit phone mock-up becomes a map of the mill (visual designer) |
| `components/icons/Icon.tsx` | 8 | Kitchen, chef, delivery icons; rank icons `apron`, `keys`, `knife`, `toque`, `bell` (visual designer) |
| `components/MergeJuice.tsx` | 7 | Promotion lines from `world.md` (Ranks); "clean merges" to "clean signatures" |
| `components/HQ.tsx` | 7 | Floor blurbs (s40 "the kitchen's packing robot arm"), track lines |
| `components/Onboarding.tsx` | 5 | Welcome copy, "junior developer" |
| `components/PerformanceReview.tsx` | 5 | Memo from Maya to Lakshmi's pass review; "Proud of you" sign-off |
| `components/TeamChat.tsx` | 5 | #orbit-team, Sam's avatar line |
| `components/Certificate.tsx` | 3 | Orbit Orders, Maya |
| `components/TopBar.tsx` | 3 | The Orbit Orders mark and wordmark |
| `components/FloorBoard.tsx` | 2 | Floors to rooms, Maya, Grabby |
| `components/SolvedModal.tsx` | 1 | `MERGED` to `SIGNED`, `REVIEWED` to `CHECKED`, `RESOLVED` to `CLEARED`, `CLOSED` to `READ`; blurbs ("Leo can answer the support queue") |
| `BugBounty.tsx`, `CodingProfile.tsx`, `Leaderboard.tsx`, `NextTicketSlip.tsx`, `TodayCard.tsx`, `boardName.ts`, `icons/NameTag.tsx` | 1 each | One line of copy each |
| `app/layout.tsx` and 9 `page.tsx` files (certificate, leaderboard, profile, review, settings, skills-check, skills, teacher, ticket) | 10 | "Orbit Orders" in page titles |
| `app/globals.css` | 2 | Comments (#orbit-team, kitchen); colour tokens per the identity doc |
| `public/og.svg` | 1 | The share image |

### scripts, e2e

| File | Hits | Change |
|---|---|---|
| `scripts/tests/test_slop.py` | 9 | Sample sentences; keep the rules, swap the examples |
| `scripts/tests/test_tracer.py` | 4 | Pizza example code |
| `scripts/tests/test_formats.py` | 2 | "deliveries" in sample code |
| `scripts/validate_content.py` | 2 | "Add rider tips" in a docstring; an `intern` mention |
| `test_final_and_skills_check.py`, `test_runner_and_validator.py`, `test_trace_and_bounty.py` | 1 each | Pinned strings from s99, the skills check, the bounty |
| `e2e/fun.spec.ts` | 8 | "Promoted to Trusted Intern.", "Progress to Junior Developer", #orbit-team, Maya |
| `e2e/season3.spec.ts` | 2 | Delivery copy |
| `e2e/season5.spec.ts` | 2 | Maya |
| (the false positives above) | | Leave |

### README and docs

| File | Hits | Change |
|---|---|---|
| `README.md` | 21 | Title, pitch, HQ, ranks, Robotics Lab section |
| `docs/PROJECT_BRIEF.md` | 6 | The world paragraph |
| `docs/design/ui-redesign-plan.md` | 16 | Living plan: update |
| `docs/design/human-pass-plan.md` | 14 | Living plan: update |
| `docs/design/ui-redesign-qa.md` | 2 | Update |
| `docs/research/` (fun-roadmap 16, playtest-beginner 10, panel-ui 7, panel-curriculum 5, playtest-2 3, competitors 1) | 42 | Dated research records. Leave as written; add one line at the top of each saying it predates Pendant |

## The order

Each step is a small commit that leaves the build and tests green. Change a test in the same commit as the string it pins.

1. **Writing docs.** `world.md`, `cast.md`, `style-guide.md`. Done in this pass.
2. **Single sources in `lib/`.** `rules.ts` (rank titles, leaderboard rows, `FICTIONAL_NOTE`), `tracks.ts`, `juice.ts` comment, with `fun.test.ts`, `tracks.test.ts` and `e2e/fun.spec.ts`. Ids and thresholds unchanged.
3. **`lib/game/teamChat.ts`.** One rewrite, run the validator.
4. **UI copy, writer's part.** `SolvedModal`, `MergeJuice`, `PerformanceReview`, `Certificate`, `Onboarding`, `HQ`, `FloorBoard`, `boardName`, `TeamChat`, `TodayCard`, `NextTicketSlip`, `BugBounty`, `Leaderboard`, `CodingProfile`, `TopBar` wordmark, the 10 page titles, `e2e/season5.spec.ts`.
5. **UI, visual designer's part.** `AppPreview` (mill map), `Icon.tsx` and `NameTag`, rank icons, `globals.css` tokens, `og.svg`. Can run beside steps 6 to 8.
6. **Robotics content, s39 to s44.** Intros and stories: Maya to Lakshmi (rewrite, don't rename), Grabby to Arm 1 in s39 and s40, Grabby-6 and "the shelves" to Arm 2 and the UR5e in s41 to s44, the pager to the queue. Then the docstrings in `rigid/`, `kin/`, `vel/`, `ik/`, `lib/runner/lab.py`, `lib/lab/viz.ts`. Keep package names (`grabby/`, `armlog/`) unless the curriculum owner wants the churn. Smallest content step, because Rosa and Byte already carry these seasons.
7. **s40 Robotics Lab** as the Arm 1 taster in the bench room; t06 to t08 point ahead to the farm.
8. **Beginner rewrite, s01 to s05** (not this pass): new robotics codebase, every story, 69 `byte.yaml` only where needed, `test_byte.py` calibration re-run, warm-ups (13 files), skills check, `e2e/season3.spec.ts`, `test_tracer.py`, `test_formats.py`, `timeline.ts`. **s50 (halt tray) and s99 (the night you sign alone) go with it**: their `requires` and final gate point at these seasons, and their code is food-domain Python.
9. **README, PROJECT_BRIEF, design docs**, then the one-line notes on the research docs.

## One curriculum conflict to settle before step 6

The founder's module order puts inverse kinematics before velocity kinematics. Today s43 is velocity (labelled "Module 3 of 8", `requires: s42-t11`) and s44 is IK ("Module 4 of 8", `requires: s43-t10`), and s44's numerical IK (Newton-Raphson, damped least squares) uses the Jacobian that s43 teaches. Swapping the labels alone would send learners into Jacobians they haven't met. Options for the curriculum owner: keep the current order and accept the exception; or split s44 so analytic IK comes third and numerical IK follows velocity. `world.md` lists the target order; the season ids in its table are today's.
