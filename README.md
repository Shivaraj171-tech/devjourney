# DevJourney: Orbit Orders HQ (working name)

**Learn robot arms from zero: the Python, the maths, the motion.**

DevJourney is one course about robot manipulators, and every part of it is open from the first visit:

1. **Python for robot arms** (Seasons 1 to 5): your first line of code to classes, tests and exceptions, all of it on the code that runs Grabby, a small robot arm: moves, joints, grippers, payloads and job queues.
2. **Robot arms and their maths**: the Robotics Lab teaches Grabby to find, reach and grasp boxes, and eight Manipulators modules go from rotation matrices to a full pick and place on a real six-joint arm, with the maths worked out step by step.

You play a new developer at **Orbit Orders**, a small (fictional) robotics team. Your teammate **Byte** is an AI that writes code fast but not always right, so you also practise reading, running and checking code you didn't write. You learn by closing short tickets (10–20 minutes): bugs, features, code-reading tasks, reviews of AI-written pull requests, and production incidents. It is not a full programming course: you mostly fix or finish existing code, and it doesn't cover git, the command line, APIs or SQL. Where it may go next is in [`docs/PROJECT_BRIEF.md`](docs/PROJECT_BRIEF.md).

No accounts, no setup: Python runs in your browser (Pyodide), and progress is saved in your browser.

**Two ways to use it**

- **On the web**: <https://shivaraj171-tech.github.io/devjourney/>
- **On your own PC, without the internet**: download the zip for [Windows](https://github.com/Shivaraj171-tech/devjourney/releases/download/pc/devjourney-windows.zip), [Mac](https://shivaraj171-tech.github.io/devjourney/download/) or [Linux](https://github.com/Shivaraj171-tech/devjourney/releases/download/pc/devjourney-linux.zip), unpack it and start "Start DevJourney". Python, numpy, MuJoCo and the 34 robot labs are inside. [Step by step](https://shivaraj171-tech.github.io/devjourney/download/). (GitHub's own "Download ZIP" button gives you only the source code.)

The zips are made by `desktop/build.py`. `.github/workflows/desktop.yml` tries each one on its own system and publishes them after every merge.

## What's in it

- **Startup HQ**: the home screen. Each season is a floor of the office and each ticket is a room. **Everything is open from the first visit**: every floor, module, ticket, bounty and the final exam. That goes for what is inside them too: any lesson step, exam problem step, quiz, Recall, warm-up, skill lesson, project solution and the final skills check can be opened at any time (`e2e/open.spec.ts`). Only the two certificates are earned, and the final tests show their answers afterwards. The content still has a suggested order (season `requires`, `chain`, ticket order; `lib/content/order.ts`), which picks each floor's "Up next" ticket and lists the rest under "Backlog" as open rooms, but nothing is locked. Wherever this README says a floor or ticket "opens after" another, read it as the suggested order. A mock-up of Grabby's screen lights up features as you ship them. The learner picks where to start (Python for robot arms, robot arms and their maths, or a mix: `lib/game/tracks.ts`), which only changes the order of the home screen.
- **Ticket workspace**: a story from a teammate, a 2-minute concept lesson (📘 Learn), a VS Code-style editor (Monaco), "Run tests" as CI checks with plain-language error explanations and a 📍 file/line pointer, a "Done when" checklist, staged hints (each costs a little XP), and a short quiz after merging.
- **Ticket types**: `bug`, `feature`, `read` (answer questions about unfamiliar code), `review` (click the lines with problems in a teammate's or AI's pull request; false alarms cost XP) and `incident` (production is down: logs, a countdown and a speed bonus).
- **Practice formats** (`formats.yaml`, small bonus XP, never a penalty): predict the output, break Byte's code, Parsons puzzles and **📋 trace tables**: fill in each watched variable step by step (a row per line that changes one), then "Check" traces the real code in Pyodide with the debugger's tracer and compares cell by cell, highlighting the first wrong row; "👀 Watch it run" replays the real values line by line (+15 XP within 2 checks, +10 after). On 6 tickets: loops, side effects, `while`, string building, nested data, sorting.
- **Byte, the AI teammate** (learn to code with an AI, and learn to catch its mistakes): on some tickets **🤖 Byte suggests** a change as a small diff. *Accept* applies it to your code, *Reject* leaves it out, *Edit it myself* applies it for you to fix. Like a real assistant, Byte is right more often than not: in Seasons 1–5 it is fully right in 12 of 22 suggestions (at least 40% in every season), partly right in 2 and wrong in 8, and it sounds equally sure either way, so you only find out by checking (accept a wrong one and the next test run shows you the lesson; turn down a right one and you miss the XP). `scripts/tests/test_byte.py` keeps that calibration, and the validator stops "pick the longest reason" from working on the "why?" questions. On others, the **💬 Ask Byte** tab lets you pick the prompt you'd send and shows what Byte writes back for each. A **🤖 Human-in-the-loop score** on the HQ and leaderboard tracks bugs caught, suggestions trusted correctly, bugs waved through and best prompts picked (+15 XP for every right call, a catch or a checked good suggestion alike, +10 per best prompt, never a penalty), with two badges (Bug Catcher, Prompt Pro).
- **Game layer**: XP, ranks (Intern → Trusted Intern → Junior Developer, the promotion lands at the end of Month One), a forgiving daily streak (one missed day is bridged), 11 badges, a daily warm-up session (up to 3 quick questions, spaced and mixed: misses come back sooner, see `lib/game/warmups.ts`), a skill tree of everything you've learned, and an office leaderboard against fictional teammates (including Sam, the rival new hire, and Byte, the AI assistant).
- **Fun layer** ([`docs/research/fun-roadmap.md`](docs/research/fun-roadmap.md)): the merge modal counts your XP up, fills the rank bar and celebrates promotions and "flow" combos (clean merges in a row); **#orbit-team**, a chat on the HQ where teammates and Byte react to what you just shipped; rooms merged or unlocked since your last visit animate once; and at the end of each floor Maya writes your **performance review** (`/review/<season>/`). All motion respects `prefers-reduced-motion`.
- **Content** (`content/`, format in [`docs/PROJECT_BRIEF.md`](docs/PROJECT_BRIEF.md) section 4, every format checked by `scripts/validate_content.py`):

  | Floor | Season | Tickets | Concepts |
  |---|---|---|---|
  | 1 | Your First Week | 10 | strings, numbers, conditionals, loops, lists, dictionaries, reading code, None, functions, mutable shared data |
  | 2 | Week Two: The AI Pair | 5 | code review, side effects, tracebacks, boolean logic, reviewing diffs |
  | 3 | Month One: Going Live | 6 | classes, JSON, writing tests, security, performance, refactoring |
  | 4 | Month Two: Working with Byte | 5 | verifying AI claims, testing AI code first, hallucinated APIs, regressions, giving AI context |
  | 5 | Month Three: Byte's Bad Habits | 6 | try/except done right, while loops, slicing and string methods, nested data, tuples and sorting, scope creep (AI habits: swallowing errors, invented parameters, editing the test, explaining an error wrongly, unrequested extras) |

  Plus 51 daily warm-ups (`content/warmups/`).

- **🐞 Bug Bounty** (`content/seasons/s50-bug-bounty`, `chain: false` without `final`: a side quest): 8 short "mystery bug" tickets from Grabby's packing cell on the HQ (off-by-one, None, mutable default, string slicing, dict KeyError, boolean order, tuple unpacking, swallowed exception), each a small separate module. No concept label and no lesson (interleaved practice: working out *which kind* of bug it is is the task), hints allowed. Each names the ticket that taught its concept (`requires:` in ticket.yaml): open from the start, but listed after the ready ones until that ticket is solved; once solved it reveals "This was an off-by-one bug" and links back to that lesson. It never blocks anything: the final exam stays gated on the last on-chain season.

- **🤖 Robotics Lab** (`content/seasons/s40-robotics-lab`, a **side floor**: `chain: false` + `requires: s01-t10` in season.yaml): Orbit Orders' packing arm, **Grabby**, with Rosa the robotics engineer. The whole floor opens once Season 1 is done; inside it, tickets open one after another, each with a lesson, hints, a quiz, Byte (5 of 8 suggestions right, 2 of them partial) and practice formats. It never blocks anything (the final exam stays gated on the last on-chain season). It is its own small codebase (`grabby/`, plain Python, no numpy), which the validator checks evolves ticket to ticket inside the floor:

  | # | Ticket | New concept | Bug |
  |---|---|---|---|
  | 1 | Where is the gripper? | Forward kinematics | degrees passed to `math.cos`, forearm angle not added to the shoulder's |
  | 2 | Reach for the box | Inverse kinematics (law of cosines) | `atan(y / x)` instead of `atan2(y, x)` |
  | 3 | Out of reach | Joint limits and reachability | ring check misses the inner edge, elbow limit never checked |
  | 4 | Smooth moves | Trajectories (joint-space interpolation) | path stops one tick short, steps sized from one joint only |
  | 5 | The shaky shoulder (incident, logs) | PID control | flipped derivative sign: overshoot 56%, oscillation |
  | 6 | Learning to reach | Q-learning | reward pays for hovering near the box, reaching it never ends the episode |
  | 7 | Too good to be true | Logistic regression (and data leaks) | a feature recorded after the grasp leaks the label |
  | 8 | The exploding network | Tiny neural networks (MLP) | unscaled inputs + too high a learning rate: the loss explodes |

  **🔭 Lab viewer**: tests (or learner code) draw with a tiny helper available in the sandbox, `from lab import viz` (`lib/runner/lab.py`, copied next to the runner): `viz.arm(frames, lengths, target=..., ghost=..., limits=...)` animates an n-link planar arm, `viz.chart(name, xs, ys, label=..., hline=..., log=...)` draws line charts (same name: another line), `viz.grid(name, values, path=...)` a heat-map grid such as a Q-table, `viz.points(name, points, labels=...)` a labelled scatter plot. The runner returns what was drawn as JSON next to the test results (rounded, capped: 12 items, 400 frames, 600 points, 200 KB; re-checked in the browser by `lib/lab/viz.ts`), and `components/LabViewer.tsx` shows it under the CI checks after every run: the arm with play/pause/replay and a keyboard slider, the target, the reachable workspace shaded, a cross where the learner's code says the gripper is, and charts with hover values. Every item has a text summary. Runs without `viz` calls are unchanged.

  **🧊 3D view**: `viz.frames3d(name, frames, axes=True, links=True, labels=..., points=..., lines=..., target=..., trail=..., scale=..., title=..., caption=...)` animates 3D coordinate frames: each animation frame is a list of 4x4 homogeneous transforms (nested lists, rows first, world poses), drawn as triads (x red, y green, z blue, and every tip labelled x / y / z so colour is never the only cue) with links between origins, a dashed target pose (a 4x4) or target point, static points and line segments, and a trail. `viz.arm3d(frames, local=True, ...)` is the convenience for arms: link-to-link transforms (T_0_1, T_1_2, ...) composed into a thick arm with triads at the base and the gripper (`axes=True`: a triad on every joint frame, e.g. each DH frame). Matrices are drawn as they are (a drifting quaternion shows as stretched axes); a bottom row that isn't [0, 0, 0, 1] is flagged, not raised. Caps: 12 transforms per frame, 400 frames, 24 lines. `components/Frames3DView.tsx` is a dependency-free canvas renderer (perspective projection from an orbit camera, grid floor at z = 0, painter's sort; maths in `lib/lab/view3d.ts`, unit-tested): drag (mouse or touch) or ←↑→↓ to turn the view, + / − (or the buttons) to zoom, 0 to reset, the same play/replay slider as the planar arm (`components/LabReplay.tsx`), and a text summary per frame (where each named frame is, where the focus frame's axes point, how far and how many degrees from the target). Both also take `ellipsoids=[{center, axes (3x3, columns = principal directions; 3x2 for a flat ellipse), radii, label}]` (e.g. a manipulability / velocity ellipsoid, drawn as a cyan wireframe of latitude and longitude rings with dashed principal axes; the summary gives its radii and condition number, "∞ (flat: singular)" when a radius is 0) and `arrows=[{start, vec, label}]` (velocities, forces, error vectors; fuchsia, with an arrowhead and its length in the summary). Each is a list of dicts (the same in every frame) or one list per frame (they change as the arm moves); caps: 4 ellipsoids and 8 arrows per frame. Log-scale charts keep 4 significant digits (an IK error of 1e-12 stays visible).

  **🕹️ Move it yourself** (walkthrough figures only): `{kind: explore2r, title, caption, lengths: [l1, l2], start: [q1, q2], speed}` puts a 2R arm in a step's pictures that the learner drags (or turns with two sliders, or snaps to a preset pose). It is drawn as a small isometric instrument after the [Anatomy](https://github.com/wheresryan22/anatomy) kit (MIT; the ported helpers in `lib/lab/iso.ts` keep its notice). On the plate under the tip it draws J's two columns and the velocity ellipse for joint speeds of `speed` rad/s, and next to it shows the tip, J, det J and the ellipse's half-axes. Every number comes from `lib/lab/arm2r.ts` (FK, J, singular values, IK with either elbow), which is unit-tested against numpy. Motion is a calm exponential follow; with reduced motion it jumps to the pose. `components/Arm2RExplorer.tsx`; `e2e/arm2r-explorer.spec.ts`.

- **Robot arms road** (`/robot-arms/`, the "Learn robot arms" card at the top of the HQ): the one page a newcomer needs. Nineteen stops in order (Level 1, Python for Robotics, Maths for robot arms, Manipulators modules 1 to 15, exam practice), each with what you can do after it, its progress and its time, and one Start / Carry on button that follows the learner and never sends them back to a stop they skipped. Every module has a **play first** toy: sliders, one goal, no code. Copy and the carry-on rule in `lib/arms/road.ts`, the toys' maths in `lib/arms/toys.ts` (both unit-tested), pictures in `components/arms/`.
- **Maths for robot arms** (`content/seasons/s38-maths-for-robot-arms`, `opens: start`): eight short tickets before Module 1, one sum each (sin and cos, length, vectors, dot product, matrix times vector, slope, two slopes and the chain rule, cross product), on one small codebase (`basics/`). Four of them have live figures (`lib/figures/maths.ts`).

- **Live figures** (`lib/figures/`, `components/figures/LessonFigure.tsx`): 35 pictures inside the Manipulators lessons that the learner moves with sliders or plays, each with one thing to try, its numbers in words, and what to notice. A lesson step shows one with `figure: <id>` in lesson.yaml. A figure is a pure function from its sliders to shapes, so `lib/__tests__/figures.test.ts` checks its numbers against the lessons' worked examples. Nothing moves until Play is pressed.

- **Report a mistake**: every lesson and notes page ends with a link (`components/ReportMistake.tsx`) to a GitHub form in `.github/ISSUE_TEMPLATE/`, with the page filled in. It sends nothing else.
- **Finish the robot arm course** (`/robot-arms/finish/`): an exam with two questions per module (`content/assessment/arms-exam.yaml`; each has a `check` that recomputes its answer, run by `scripts/tests/test_arms_exam.py`), two projects from an empty file (`whole-job`, `past-the-posts`) and a printable certificate. Logic in `lib/arms/finish.ts`, saved in `progress.arms`. Every finished project gives 200 XP. Arm tickets also unlock warm-ups (`content/warmups/w052` on) and have their own list in the skill tree.

- **Notes** (`/notes/`): one page per Manipulators module, made from the module's own summary lesson, its live figures, and links to free courses (`content/notes/reading.yaml`, with what each says about reuse). Links only: nothing is copied from them. Prints cleanly.

- **Write it yourself** (`/build/`, `content/projects/<id>/`): projects that start from an empty file, one or more per road stop, from a pick logbook to a solver, a simulator, a controller and a whole pick and place. `project.yaml` lists the steps and which checks belong to each, `starter/` holds the blank file (plus read-only helpers), `solution/` one way to do it, `tests/` the checks. A step turns green when its checks pass; the learner's code is kept in the browser. `scripts/tests/test_projects.py` checks that every blank file fails every check with "Not written yet" and every solution passes. **Playground** (`/playground/`): any Python, one Run button, the same `viz` drawings; its examples are in `lib/projects/examples.ts`.

- **🦾 Manipulators** (a deep track, one side floor per module, `chain: false` + `lesson: long`; Module 1 has `requires: s01-t10`, each later module `requires` the previous module's last ticket, so the modules open in sequence): the robot-arm maths behind real manipulators, taught **intuition first, then the key maths derived step by step, then implemented** in plain Python (no numpy in the browser: learners write their own tiny `mat` helper in Module 1 and keep it). Lessons are deep (`lesson: long` in season.yaml: up to 700 words of prose, sections **Intuition / The maths / Worked example / Watch out / AI check**, every python block run by the validator and its `# Output:` checked). The modules:

  | Module | Topic | Status |
  |---|---|---|
  | 1 | Rigid-body motion: rotations, composition order, Euler angles and gimbal lock, axis-angle (Rodrigues), quaternions and slerp, homogeneous transforms, frame chains | ✅ `s41-manipulators-m1` |
  | 2 | Forward kinematics: joints and DOF, composing link transforms, Denavit-Hartenberg tables, the 6-DOF UR5e, the spherical wrist, the product of exponentials, DH = PoE | ✅ `s42-manipulators-m2` |
  | 3 | Velocity kinematics: the Jacobian (numeric, by hand, geometric, analytical (Euler-rate), space and body), singularities, manipulability ellipsoids, statics | ✅ `s43-manipulators-m3` |
  | 4 | Inverse kinematics: counting solutions, analytic (law of cosines, wrist centre), Newton-Raphson on position and full pose, damped least squares, choosing a solution | ✅ `s44-manipulators-m4` |
  | 5 | Trajectories: cubic and quintic polynomials, trapezoidal profiles, joint vs task space | ✅ `s45-manipulators-m5` |
  | 6 | Dynamics: the Lagrangian 2-link arm, M(q), C(q, q̇), g(q), Newton-Euler for any arm, simulation | ✅ `s46-manipulators-m6` |
  | 7 | Control: PD, gravity compensation, integral action, computed torque, task-space and impedance control, gains and the tick | ✅ `s47-manipulators-m7` |
  | 8 | Grasping: friction cones, squeeze and wrenches, internal forces, antipodal grasps, force closure, grasp quality, pick and place | ✅ `s48-manipulators-m8` |
  | 9 | Moving around obstacles: collision checks, configuration space, potential fields, A*, RRT, shortcuts, clearance, checking the driven path | ✅ `s51-manipulators-m9` |
  | 10 | Cameras: point to pixel and back, finding a box, lens distortion, calibration, the camera on the wrist, hand-eye calibration, visual servoing | ✅ `s52-manipulators-m10` |
  | 11 | To a real robot: joint states by name, URDF, limits, trajectory messages, stale data, actions, the slow first run | ✅ `s53-manipulators-m11` |
  | 12 | Learning from people: examples from recordings, nearest neighbour, behaviour cloning, honest tests, drift, DAgger, two good ways, action chunks, success rates | ✅ `s54-manipulators-m12` |
  | 13 | Seeing in depth: point clouds, depth and distance, voxel thinning, RANSAC planes, stray points, clusters, rigid fit, ICP, several starts | ✅ `s55-manipulators-m13` |
  | 14 | Next to people: averages, low-pass and median filters, blending sensors, a one-number Kalman filter, touch detection, separation distance, hysteresis, contact speed | ✅ `s56-manipulators-m14` |
  | 15 | A joint to spare: least motion, self-motion, null-space wishes, drift, joint stops, elbows and posts, weights, task priority, repeating poses | ✅ `s57-manipulators-m15` |

  **Module 1: Rigid-body motion** (`content/seasons/s41-manipulators-m1`, "🦾 Manipulators · M1" on the HQ via season.yaml `short_title`): Grabby moves up to the 3D shelves, so boxes must arrive the right way round. Its own codebase (`rigid/`), evolving ticket to ticket; every ticket draws in the 3D view; Byte is right on 5 of 8 suggestions (3 partial), 4 with a "why" decision; 10 of 11 tickets have practice formats.

  | # | Ticket | Concept | Bug |
  |---|---|---|---|
  | 1 | Turn the box | 2D rotation matrix: the columns are the turned axes | Byte wrote the turned axes as rows (Rᵀ: turns clockwise) |
  | 2 | Order matters | the `mat` helper and composition order | `matmul` is a TODO; `then(first, second)` multiplies in reading order |
  | 3 | Which way is up? | rotations about x / y / z, RᵀR = I and det = +1 | `rot_y` sign pattern copied from `rot_x`; `is_rotation` accepts mirrors |
  | 4 | Gimbal lock | ZYX Euler angles, extraction, gimbal lock (shown in 3D) | pitch sign; no lock branch (atan2 of rounding noise) |
  | 5 | One axis, one angle | axis-angle, Rodrigues' formula, the 180° case | axis not normalised; 0/0 at 180° |
  | 6 | The drifting wrist | quaternions: half angle, Hamilton product, q v q*, IMU integration | full angle instead of half; no renormalisation (|q| drifts to 1.05) |
  | 7 | Smooth turns | slerp vs (normalised) lerp, the double cover | lerp rushes the middle; no short-way flip |
  | 8 | Undo the move | 4x4 homogeneous transforms and their inverse | Byte's inverse transposes the whole 4x4 |
  | 9 | Through the gripper's eyes | frames of reference, T_a_b naming, chains | box seen with T_base_gripper instead of its inverse |
  | 10 | The wrong tray (incident, logs) | debugging a pose chain | chain multiplied gripper-first; arm walks before it tilts |
  | 11 | Module 1 concept check (read) | the module on one page | 9 mixed conceptual and numeric questions, predict and Parsons |

  **Module 2: Forward kinematics** (`content/seasons/s42-manipulators-m2`, "🦾 Manipulators · M2" on the HQ): Orbit Orders buys a real six-joint arm, Grabby-6, and the team builds its forward kinematics from a single joint up to the full 6-DOF UR5e in 3D. A **sequential side floor**: `requires: s41-t11`, so the HQ shows "🔒 opens after Manipulators · M1" until Module 1 is done. Its codebase starts from Module 1's final `rigid/` and adds `kin/`; every code ticket draws the arm with `viz.arm3d(..., axes=True)`, a triad on every joint frame. The UR5e uses Universal Robots' nominal, uncalibrated DH parameters (the same values and sources as `labs/manipulators/toolbox/robots.py`), checked against the documented home pose and against the numpy laptop lab at random poses. Byte is right on 5 of 8 suggestions (2 partial), 4 with a "why" decision; 10 of 11 tickets have practice formats.

  | # | Ticket | Concept | Bug |
  |---|---|---|---|
  | 1 | What is a joint? | revolute vs prismatic, DOF and Grübler's count, why 6 DOF | the lift (prismatic) turns instead of sliding; Grübler forgets the ground (a 6-joint arm "has 12 DOF") |
  | 2 | Two links, one chain | FK by composing link transforms (a 2-link arm in 3D) | `frames_in_base` returns the link transforms un-chained: the elbow is right, the tip isn't |
  | 3 | Three joints, one order | FK of a 3-DOF RRR arm (yaw, shoulder, elbow) | Byte multiplies the chain wrist-first: right at home, wrong everywhere else |
  | 4 | Four numbers per joint | the DH convention: θ, d, a, α and reading a table | a row unpacked as (a, α, offset, d): the 0.20 m pedestal becomes a 0.20 rad turn |
  | 5 | Your own DH table | deriving a DH table from frames | Byte's table: no 90° twist at the base, the upper arm's length in the d column |
  | 6 | Six joints: the UR5e | 6-DOF FK from a datasheet table (six frames in 3D) | a2, a3 typed positive: the home pose is mirrored |
  | 7 | The wrist centre | spherical wrist, wrist centre, position/orientation decoupling | z6 taken from the third row instead of the third column |
  | 8 | Screws and exponentials | product of exponentials: screw axes, e^([S]θ) in pure Python | the revolute twist's translation is v θ (a slide) instead of G(θ) v |
  | 9 | Two roads, one pose | DH and PoE agree (a proof, then random poses) | joint i's screw taken from frame i instead of frame i-1 |
  | 10 | The missing ninety (incident, logs) | joint offsets and tool frames | the elbow's 90° θ offset "tidied" away; the gripper returns the flange, not the fingertips |
  | 11 | Module 2 concept check (read) | the module on one page | 9 mixed questions, predict and Parsons |

  **Module 3: Velocity kinematics** (`content/seasons/s43-manipulators-m3`, "🦾 Manipulators · M3" on the HQ, `requires: s42-t11`): Grabby-6 has to match a conveyor's speed, so the team builds its Jacobian: how joint speeds become gripper speeds, where the arm loses a direction, and the forces the same matrix sends back to the motors. Its codebase starts from Module 2's final `kin/` + `rigid/` and adds `vel/` (plain Python: the learners' own Gaussian elimination for det, rank and solve, Jacobi eigenvalues for the ellipsoid). Conventions match the laptop labs 09-10: geometric Jacobian [Jv; Jw], twists (w, v), J_b = Ad(T_sb⁻¹) J_s, the UR5e's nominal DH and closed-form det J. Every code ticket draws in 3D with velocity arrows or the manipulability ellipsoid. Byte is right on 5 of 8 suggestions (2 partial), 4 with a "why" decision; all 10 tickets have practice formats.

  | # | Ticket | Concept | Bug |
  |---|---|---|---|
  | 1 | How fast is the gripper? | velocity kinematics by central differences (2-link) | `step()` nudges the caller's list in place: a forward difference over 2h, half the speed |
  | 2 | The two-link Jacobian | the Jacobian by hand, det J = l1 l2 sin q2 (velocity ellipse in 3D) | sin(q2) where the forearm's angle is q1 + q2: right only at q1 = 0 |
  | 3 | One column per joint | geometric Jacobian z(i-1) × (p_e - p(i-1)), z(i-1); the analytical (Euler-rate) Jacobian J_A = blockdiag(I, B⁻¹) J | joint i's axis taken from frame i: only the base column is wrong |
  | 4 | Who checks the checker? | the UR5e's 6x6 Jacobian vs finite differences (flange v and w arrows) | the checker's w = vee(Rᵀ Ṙ) is the flange-frame spin, not the base frame's |
  | 5 | Two frames, one motion | space and body Jacobians, the adjoint | a (v, w) adjoint ([p]R top-right) in a (w, v) codebase |
  | 6 | Where the arm gets stuck | singularities: rank, det, the stretched elbow and the wrist flip in 3D | no sign flip on a row swap; the wrist test reads q4 instead of q5 |
  | 7 | The ellipsoid goes flat | manipulability (Yoshikawa) and the velocity ellipsoid, flattening in 3D | eigenvalues used as radii; w = det(J Jᵀ) without the root |
  | 8 | Hold that box | statics τ = Jᵀ F | J F instead of Jᵀ F: "the shoulder holds nothing" straight out |
  | 9 | The frozen wrist (incident, logs) | condition number monitoring | κ squared ("faster, no sqrt"): the arm freezes 28° from the flip |
  | 10 | Module 3 concept check (read) | the module on one page | 9 mixed questions, predict and Parsons |

  **Module 4: Inverse kinematics** (`content/seasons/s44-manipulators-m4`, "🦾 Manipulators · M4", `requires: s43-t10`): the planner knows where the box is; which joint angles? Starts from Module 3's final code and adds `ik/`. Newton's iterates are drawn one per few frames with the error arrow and a log-scale error chart; damped steps at the edge of reach show the flattening ellipsoid. Conventions match the laptop labs 12-15: body twist error V_b = log(T_sb⁻¹ T_sd) with J_b, DLS dq = Jᵀ (J Jᵀ + λ² I)⁻¹ e, the closest solution within limits. Byte is right on 5 of 8 suggestions (2 partial), 4 with a "why" decision; all 10 tickets have practice formats.

  | # | Ticket | Concept | Bug |
  |---|---|---|---|
  | 1 | Forward kinematics, backwards | how many IK solutions (the reachable ring; brute force in 3D) | no inner radius; the edges counted as 2 |
  | 2 | The law of cosines | analytic two-link IK, elbow up / down, atan2 | the shoulder correction uses abs(s2); `abs(c2) > 1` rejects a box at full reach |
  | 3 | Three joints, backwards | base angle + planar arm, four solutions | the in-plane height measured from the floor, not the shoulder |
  | 4 | Find the wrist first | wrist-centre decoupling for a spherical wrist | the wrist assumed D6 above the flange: right only for picks from above |
  | 5 | Newton, step by step | Newton-Raphson on position, quadratic convergence (frame by frame in 3D) | e = p(q) - target: every step walks away |
  | 6 | Position and orientation | full-pose Newton on the UR5e with the body twist error | log_SE3 returns p instead of G⁻¹(θ) p θ (and Newton still converges) |
  | 7 | Damping the explosion | damped least squares | plain Newton (`solve(J, e)`): 170 rad steps 5 cm out of reach |
  | 8 | Which of the four? | joint limits, the closest solution | a signed sum as the distance; limits checked at one end only |
  | 9 | The box at the edge of reach (boss incident, logs) | robust IK: damped and clamped steps | damping and the step clamp "simplified" away: the elbow thrashes, joint 3 jumps 9 rad in one step |
  | 10 | Module 4 concept check (read) | the module on one page | 9 mixed questions, predict and Parsons |

  **Module 5: Trajectories** (`content/seasons/s45-manipulators-m5`, "🦾 Manipulators · M5", `requires: s44-t10`): IK says where to end up; this module is about the way there. Starts from Module 4's final code and adds `traj/`. The numbers match the laptop labs 16-17 (the same peak constants, the trapezoid with its triangular case, the UR5e test move that bows 8.7 cm off the line in joint space). Every code ticket draws the arm in 3D and charts a speed, an acceleration or a share of the motor limits. Byte is right on 5 of 8 suggestions (2 partial), 6 with a "why" decision; all 10 tickets have practice formats.

  | # | Ticket | Concept | Bug |
  |---|---|---|---|
  | 1 | Where, and when | path and timing kept apart, dq/dt = D ds/dt | s runs past 1 (the arm drives past the box); the rate forgets 1/T |
  | 2 | Through the waypoint | cubics with speeds at both ends, via points | the rest-to-rest a2 and a3 used for every move |
  | 3 | The box that moved | quintics by a 6x6 system, retargeting mid-move | 1 instead of 2 in the x''(0) row: invisible from rest to rest |
  | 4 | How short can it be? | peaks against the limits, the minimum duration | average speed instead of the peak; no square root on the acceleration bound |
  | 5 | The nudge that jumps | the trapezoidal profile | no triangular case: short moves get a negative cruise |
  | 6 | Arrive together | one s(t) for every joint, the tightest limits | the joint with the furthest to go sets the pace |
  | 7 | A straight line for the gripper | task-space lines: position, orientation, warm-started IK | rotation matrices blended entry by entry |
  | 8 | Past the base | joint limits along a path near a singularity, time stretching | the average joint speed; a square root on the speed ratio too |
  | 9 | The long way round (incident, logs) | continuous joint angles (unwrapping) | every angle wrapped to ±180° before interpolation: joint 1 spins 357° |
  | 10 | Module 5 concept check (read) | the module on one page | 9 mixed questions, predict and Parsons |

  **Module 6: Dynamics** (`content/seasons/s46-manipulators-m6`, "🦾 Manipulators · M6", `requires: s45-t10`): what a motion costs, and what happens when the motors let go. Starts from Module 5's final code and adds `dyn/`. First the upright two-link arm by hand, then any arm by Newton-Euler (a 3-joint arm and the UR5e, with the masses and inertias of laptop lab 19), then a simulator. The formulas agree with the laptop labs 18-19 to round-off. Every code ticket draws the arm in 3D and charts a torque, an inertia or an energy. Byte is right on 5 of 8 suggestions (1 partial), 5 with a "why" decision; all 10 tickets have practice formats.

  | # | Ticket | Concept | Bug |
  |---|---|---|---|
  | 1 | Holding still isn't free | gravity torques g(q) | the elbow's own angle used for the angle to the floor; the shoulder forgets the forearm's weight |
  | 2 | Easier with the elbow bent | moment of inertia, the parallel-axis theorem | the forearm's distance is taken as if the arm were always stretched out |
  | 3 | Two joints, one matrix | the mass matrix from kinetic energy | the shoulder doesn't turn the forearm (Jw2 = [0, 1]) |
  | 4 | A 2 goes missing | Coriolis and centrifugal torques, Ṁ - 2C skew | a qd1 missing in C: invisible with one joint moving |
  | 5 | Slower is not lighter | inverse dynamics, how torques scale with time | gravity scaled by 1/k² as well |
  | 6 | Link by link | recursive Newton-Euler | the next link's force has no lever arm |
  | 7 | Negative inertia | M(q), g(q) and the bias of any arm (UR5e) | gravity left on while asking for the columns of M |
  | 8 | Motors off | forward dynamics as a coupled solve | each joint divided by its own diagonal entry |
  | 9 | Energy from nowhere (incident, logs) | numerical integration | explicit Euler: a released arm swings 28 cm too high |
  | 10 | Module 6 concept check (read) | the module on one page | 9 mixed questions, predict and Parsons |

  **Module 7: Control** (`content/seasons/s47-manipulators-m7`, "🦾 Manipulators · M7", `requires: s46-t10`): which torque to give, tick after tick. Starts from Module 6's final code and adds `ctrl/`; `ctrl/loop.py` closes the loop around Module 6's simulator (torque held for one tick, torque limits, a push on the gripper). Joint-space control first, then the spring moves to the gripper. The topics follow laptop labs 21-25. Every code ticket draws the arm in 3D and charts an angle, an error, an energy, a force or a torque. Byte is right on 5 of 8 suggestions (1 partial), 6 with a "why" decision; all 10 tickets have practice formats.

  | # | Ticket | Concept | Bug |
  |---|---|---|---|
  | 1 | A spring and a damper | PD control, natural frequency and damping ratio | the 2 missing in kd = 2 ζ wn J: asked for 5% overshoot, got 31% |
  | 2 | Told 0.5, stopped at 0.32 | steady-state error as a fixed point | wrong sign, and gravity evaluated at the goal |
  | 3 | Carry your own weight | gravity compensation, float mode | g(q) worked out once, at the start of the move |
  | 4 | A false alarm in joules | Lyapunov energy, dV/dt = -Σ kd q̇² | the ½ missing on the springs |
  | 5 | The sum that kept growing | integral action and windup | the sum grows while the motor is at its limit |
  | 6 | Always a little late | computed-torque control | the plan's acceleration is never used |
  | 7 | Pulled the wrong way | task-space control, τ = Jᵀ F + g | J used for Jᵀ (3x3, so nothing crashes) |
  | 8 | The label that slides | impedance control, K = R diag Rᵀ | the stiffness stays in the table's axes on a sloping lid |
  | 9 | The shaking elbow (incident, logs) | gains and the control tick, kd dt / J | one set of gains, made for the heaviest joint |
  | 10 | Module 7 concept check (read) | the module on one page | 9 mixed questions, predict and Parsons |

  **Module 8: Grasping** (`content/seasons/s48-manipulators-m8`, "🦾 Manipulators · M8", `requires: s47-t10`): what holds the box. Starts from Module 7's final code and adds `grasp/`; `grasp/scene.py` places the arm and the fingers for the pictures. Friction cones, wrenches and grasp poses are in 3D; internal forces, antipodal pairs, force closure and epsilon are for flat grasps (3-number wrenches, exact and fast in the browser), while laptop labs 26-28 do the six-dimensional versions and the MuJoCo pick. The last tickets use the UR arm. Every code ticket draws an arm in 3D and has a chart. Byte is right on 5 of 8 suggestions (1 partial), 5 with a "why" decision; all 10 tickets have practice formats.

  | # | Ticket | Concept | Bug |
  |---|---|---|---|
  | 1 | The finger that pulls | the friction cone | a pull counts as a push; the drag is checked entry by entry |
  | 2 | Lost on the way up | squeeze force of two fingers | the lift's acceleration is ignored |
  | 3 | A turn from nowhere | contact wrenches | moments about the base, the weight's about the box |
  | 4 | Balanced on paper | internal forces | the pseudo-inverse alone: balanced forces, no squeeze |
  | 5 | Cheese for the gripper | antipodal grasps | only one finger's cone is checked |
  | 6 | Three fingers on the lid | force closure | full rank taken for closure |
  | 7 | How good is good? | grasp quality (epsilon) | moments and forces mixed without a length |
  | 8 | The long way to turn | grasp poses and symmetry | turns compared without wrapping |
  | 9 | Lifted too soon (incident, logs) | pick and place as phases | the lift doesn't wait for the finger force |
  | 10 | Module 8 concept check (read) | the module on one page | 9 mixed questions, predict and Parsons |

  **Exam practice** (`content/seasons/s49-exam-practice`, "📝 Exam practice", `chain: false` + `opens: start`): twenty-two pen-and-paper problems of the kind manipulator exams set (degrees of freedom with Grübler's formula and where it fails, a transform from a description, rotating a frame about its own axis, moving an object in the fixed frame, Euler rates to angular velocity, a DH table with a sliding joint, a 2R Jacobian (tip velocity, singularities, J⁻¹, τ = Jᵀ F), 2R inverse kinematics (both elbows, reach), manipulability with the pseudo-inverse and damped least squares, cubic and quintic trajectories, parabolic blends ending at rest and ending moving, potential fields on a 2R arm, A* by hand with an RRT step, RRT* and PRM, the inertia tensor and the parallel axis theorem, Christoffel symbols and the skew-symmetry of Ṁ - 2C, forward dynamics after a power cut with explicit and semi-implicit Euler, joint control with PD, gravity compensation and computed torque, impedance control with natural and artificial constraints, visual servoing with the interaction matrix, and a clearly marked overview of learning-based control: behaviour cloning, DAgger, Q-learning, sim-to-real), each split into small steps. They are `type: read` tickets with a `walkthrough.yaml` (problem, optional `figures` in the Lab viewer's viz format, steps with `ask` / `answer` / `hint` / `mistakes` / `explain` and optional `figures`, the worked `solution` and a `verify` Python block). Answers are numbers, vectors or matrices typed as plain expressions (`sqrt(3)/2`, `-0.5`, `pi/4`; parsed in `lib/game/walkthrough.ts`, never eval'd) or a choice; a typed answer that matches a listed mistake gets that mistake's explanation. The validator runs `verify`, which must set an `answers` dict that agrees with every step's answer, so no number in a walkthrough is typed by hand. Pictures: every walkthrough has animations or charts (3D frames turning and moving, the Euler-rate axes, the DH arm moving, q / q̇ / q̈ curves, gradient descent on the 2R arm, the falling arm and the integrators' energy error), drawn by the Lab viewer. The problem's set-up shows with the problem; a step's pictures open only once that step is done, so they explain the number just found and never give it away. Their numbers come from the same generator as `verify` (and, for the simulations, from a fine-step simulation checked against the paper's answers); the validator checks every figure against the viewer's limits so nothing is silently cut. The problems are listed in a suggested order (Q2 and Q3 reuse Q1's frames, the blends build on the polynomials), but `any_order: true` in season.yaml opens every one from the start, so a student can go straight to a weak topic. Spec: `e2e/exam-practice.spec.ts`.

  **Exam room** (`/exam-room/`, `components/ExamRoom.tsx`, linked from the exam floor's board and the end of every walkthrough): get ready for a manipulators exam. *Your weak spots* rates each walkthrough topic from what the learner actually did (share of finished steps right on the first check, and marks kept on the matching questions of the last mock paper, the weaker of the two; no data, no rating) and lists the named mistakes they make most ("That's the transpose..."). Walkthroughs record every wrong check per step (`lib/game/walkthroughSaved.ts`). *Mock papers* (`content/assessment/mock-exams/*.yaml`, loaded by `loadMockExams`) are timed papers with marks per part and no hints: questions with `parts` (`ask`, `marks`, an answer box as in walkthrough.yaml, optional `mistakes`), a `practice` ticket to revisit, a worked `solution`, and one `verify` Python block that sets `answers = {"q1.a": ...}`. The validator runs it like a walkthrough's and checks the marks add up to 40. There are four papers (`mock-1` to `mock-4`, fixed numbers, no question repeated; paper 2 adds the Jacobian and inverse kinematics, paper 3 covers the later lectures: degrees of freedom, joint and force control, visual servoing, planning, inertia and manipulability; paper 4 goes with Modules 8 to 11 and is mostly about grasping, so its questions point at module tickets, and the report adds a row for each of those once the paper has been sat). A paper sat again partly tests memory of that paper, so the weak-spots report counts each paper's first sitting (kept for good in `first`, with a count of `sits`); later sittings are shown as practice. The clock keeps running across reloads and hands the paper in when it reaches zero; marks are recomputed from the saved entries (`lib/game/mockSaved.ts`, `lib/game/examReport.ts`). Spec: `e2e/exam-room.spec.ts`.

  **Flashcards and Listen** (`/exam-room/cards/`, linked from the exam room and from every walkthrough by its ticket id in the URL hash). *Flashcards* (`content/assessment/flashcards/*.yaml`, `components/Flashcards.tsx`): cards with a `ticket`, a `front` question and a Markdown `back`, self-graded "I knew it" / "Not yet" into Leitner boxes with the warm-ups' intervals (1, 3, 7, 14 days; `lib/game/flashcards.ts`, saved per deck in localStorage). A missed card comes round again at the end of the session. Cards that state a formula are marked `checked: true`, and the deck's `verify` Python must test each of them numerically and list it in `checked`, so no formula card is on trust. *Listen* is switched off for now: its page (`app/exam-room/listen/page.tsx`) and links were removed, and the player and episodes are kept so it can return from git history. It was (`content/assessment/podcasts/*.yaml`, `components/Podcast.tsx`): short two-host episodes, one per walkthrough, read aloud by the browser's own speech engine (the Web Speech API), a sentence at a time, with a different voice per host where the device has two. Nothing is downloaded or sent; voices differ by device; the transcript is always on the page and highlights the line being read. The validator only lets plain words through in a spoken line ("theta dot", not symbols). Spec: `e2e/study-tools.spec.ts`.

  **Write it out** (`/exam-room/derive/`, `content/assessment/derivations/*.yaml`, `components/Derivations.tsx`): full derivations the written paper asks for (Lagrange for RR, RP and PR arms, Newton-Euler for RR, why Ṁ - 2C is skew), solved on paper against a clock of 4.5 minutes a mark, then self-marked by ticking the lines of a mark scheme. Each question's `rubric` must add up to its `marks`, and the sheet's `verify` Python must check every question's closed forms (against a numeric Euler-Lagrange and a Newton-Euler pass) and list it in `checked`. Every attempt is kept in localStorage (`lib/game/derivations.ts`), so a question can be tried again; the list shows the best score. Spec: `e2e/derivations.spec.ts`.

  **Module 9: Moving around obstacles** (`content/seasons/s51-manipulators-m9`, `requires: s48-t10`): a flat two-link arm between two posts. Unlike Modules 2 to 8 it has a small codebase of its own (`plan/`) and short lessons (no `lesson: long`), because planning is easiest to see on a map with two axes. Live figures in `lib/figures/m9.ts`. Spec: `e2e/manipulators-m9.spec.ts`.

  **Module 10: Cameras** (`content/seasons/s52-manipulators-m10`, `requires: s51-t10`): a camera above the table, then on the wrist, in a small codebase of its own (`see/`), with short lessons like Module 9. Live figures in `lib/figures/m10.ts`. Spec: `e2e/manipulators-m10.spec.ts`.

  **Module 11: To a real robot** (`content/seasons/s53-manipulators-m11`, `requires: s52-t09`): the UR7e's URDF against Module 2's DH table, and ROS messages as plain Python classes with ROS's field names (`real/`). ROS itself doesn't run in the browser. `/robot-arms/laptop/` lists the labs in `labs/manipulators` (read from `catalog.py` by `lib/arms/labs.ts`) and links the ROS 2 guides. Live figures in `lib/figures/m11.ts`. Spec: `e2e/manipulators-m11.spec.ts`.

  **Module 12: Learning from people** (`content/seasons/s54-manipulators-m12`, `requires: s53-t09`): imitation learning with copies small enough to read (nearest neighbour and a straight line, `learn/`). The faults are the ones large systems have: views paired with the wrong step, a test that leaks, small errors that add up, two good ways averaged into a bad one, a pause that never ends, a lucky score. Live figures in `lib/figures/m12.ts`, project `show-it-once`. Spec: `e2e/manipulators-m12.spec.ts`.

  **Module 13: Seeing in depth** (`content/seasons/s55-manipulators-m13`, `requires: s54-t10`): from a depth picture to the pose of a part, in plain Python on small clouds (`cloud/`). The faults are missing readings taken for zero, beam length taken for depth, `int()` for a grid cell, a plane fitted to everything, and ICP with fixed pairs or a single start. The fit is in the plane (the part lies on the table); the lesson names Kabsch for 3D. Live figures in `lib/figures/m13.ts`, project `which-box-first`. Spec: `e2e/manipulators-m13.spec.ts`.

  **Module 14: Next to people** (`content/seasons/s56-manipulators-m14`, `requires: s55-t10`): noisy sensors first, then an arm with company (`near/`). The faults are a filter that looks into the future, a share per reading instead of a time constant, a spike that an average spreads, a Kalman filter without process noise, a torque limit that ignores the load, a person who is expected to stop, and a limit without hysteresis. The safety tickets teach the ideas behind ISO 10218 and ISO/TS 15066 from open papers (listed in `content/notes/reading.yaml`), say that the standards weren't read, and that nothing here clears a real cell. Keep those sentences. Live figures in `lib/figures/m14.ts`, project `share-the-table`. Spec: `e2e/manipulators-m14.spec.ts`.

  **Module 15: A joint to spare** (`content/seasons/s57-manipulators-m15`, `requires: s56-t10`): redundancy with three joints in the plane standing in for seven in space (`spare/`), so every number can be checked by hand. The faults are a joint held still, a wrong sign in a cross product, a wish without the projection, drift, zero taken for the middle of the range, the hand's Jacobian used for an elbow, weights upside down, and a second task that forgets the first. Live figures in `lib/figures/m15.ts`, project `night-shift` (four joints, two to spare). Spec: `e2e/manipulators-m15.spec.ts`.

  **Authoring a module** (fifteen are built; this is how a further one would go): copy the shape of the last one, `content/seasons/s48-manipulators-m8/season.yaml`, with `chain: false`, `requires: s47-t10` (the previous module's last ticket: a side floor's `requires` may name another side floor's ticket; the validator checks it exists, isn't the floor's own and that the floors' requires never loop, and the HQ says "🔒 opens after Manipulators · M7"), `lesson: long`, `icon: "🦾"` and a `short_title`; it appears on the HQ and opens with no code change. Start its codebase from the previous module's final package (copy its last ticket's starter into the new t01 starter; the evolving-codebase check then runs inside the floor). One concept per ticket; each concept.md has the five sections and a worked example whose `# Output:` the validator runs; tests use tolerances and helpful messages; draw with `viz.arm3d` (link-to-link transforms per pose, which is exactly forward kinematics) or `viz.frames3d`, and `viz.chart` for joint trajectories, torques and errors. Add the concept slugs to `lib/content/concepts.ts`, a spec like `e2e/manipulators-m1.spec.ts`, and a row to the table above.

- **Final exam: Byte's Week Alone** (`content/seasons/s99-final`, `chain: false` + `final: true` in season.yaml): an unseen module (Grabby's battery service), 3 tickets (review Byte's PR with 3 mistakes, fix a bug from the logs, write tests that catch Byte's 4 earlier versions). Exam mode: no hints, lesson, Byte or concept label; normal CI checks. It opens when the nearest on-chain season before it is complete (`lib/content/order.ts`), so new seasons slot in before it with no code change.
- **Skills check** (`/skills-check/`, `content/assessment/skills-check.yaml`): 12 questions (predict the output, which input catches the bug, spot the bug line, pick the right one of Byte's 3 answers), every answer verified by running it. Taken as a skippable baseline after onboarding and again as the final check, suggested before the final exam and open at any time; "Baseline 5/12 → Final 11/12" shows on the HQ, the performance review and as a shareable line. Merging the 3 exam tickets and taking the final check unlocks the printable **Human in the loop: verified** certificate (`/certificate/`).
- **🧭 My coding profile** (`/profile/`, from the Today card and the top bar): personalization from what the learner's code actually does, all in the browser (no AI, no server). Each test run adds a small run log entry per ticket (`lib/game/runLog.ts`: passed/total, failing check names, error kinds such as KeyError or timeout, a code hash to tell whether the code changed, Step through used; never the code, newest 20). `lib/game/profile.ts` turns that plus hints, quiz first picks, warm-ups, practice formats and Byte calls into a mastery estimate per concept (recency-weighted, every line with its evidence: "3 KeyErrors on #6") and habits (trusts Byte quickly, edge cases, re-runs without changes, uses the debugger, hints, reads errors). It feeds the warm-up scheduler ("Made for you"), "Recommended for you" on the Bug Bounty board, one focus line on the Today card, a nudge on Byte's card, and in-ticket help after 3 failed runs on the same check (`lib/game/help.ts`). Never a penalty.
- **Settings & backup** (`/settings/`, ⚙️ in the top bar): progress lives only in the browser (Safari can clear it after 7 days without a visit), so learners can download a backup file or copy a **backup code** (`DJB1.z.…`, compressed, versioned, CRC-32 checked), restore either one after a preview ("26 tickets merged, 1840 XP, saved 3 days ago"), and reset with a typed confirmation. The HQ shows a gentle reminder after 7+ days without a backup. Logic: `lib/progress/backup.ts`.
- **Teacher view** ([`/teacher/`](https://shivaraj171-tech.github.io/devjourney/teacher/), not in the main nav): no accounts. Students type the teacher's class code on `/settings/` and send a **class report code** (`DJR1.…`: name, class code, tickets merged per floor, XP, Byte stats, skills check scores, last active day; no code or answers). The teacher pastes the codes (or a text file of them) and gets a sortable table, per-student cards, class averages (tickets per floor, Byte catch rate, skills check gain) and a CSV download. Everything is decoded and stored only in the teacher's browser. Logic: `lib/teacher/`.
- **Research**: competitor analysis in [`docs/research/competitors.md`](docs/research/competitors.md).

## Run it

Requires Node 20+ and Python 3 (Python is only for the content tools).

```bash
npm install
```
```bash
npm run dev
```
Then open http://localhost:3000.

Production build (fully static site in `out/`, deployable to any static host):
```bash
npm run build
```
```bash
npm start
```
That serves `out/` at http://localhost:3000.

## Tests and checks

| Command | What it checks |
|---|---|
| `npm run validate-content` | Every ticket: starter fails its tests, solution passes, metadata/hints/quiz/lesson valid, codebase evolves ticket to ticket (needs `pip install pyyaml`) |
| `python3 -m unittest discover -s scripts/tests` | Tests for the Python test runner and the content validator |
| `npm run test:unit` | Game rules, error explanations, checklist parsing |
| `npm run e2e` | Playwright end-to-end: plays every ticket of every season in a real browser (Python in Pyodide) |
| `npm run lint` | ESLint |

`.github/workflows/test.yml` runs all of these (plus `npx tsc --noEmit` after `npx next typegen`) on every pull request, and the deploy workflow (`.github/workflows/deploy.yml`) runs it again on every push to main; the site is built and published only if it passes. The e2e suite refuses to run against an `out/` older than any source or content file, or a server on the port that serves a different `out/` (`e2e/global-setup.ts`): run `npm run build` first, or set `E2E_ALLOW_STALE_OUT=1` to run anyway.

Want to help? See [CONTRIBUTING.md](CONTRIBUTING.md).

## How it works

- `content/`: seasons and tickets (story, lesson, starter code, tests, reference solution, hints, quiz). Read at build time; the reference solution is never sent to the browser.
- `lib/runner/test_runner.py`: a tiny stdlib-only test runner (plain `assert` tests, no pytest). Used by the validator **and** inside the browser.
- `public/runner-worker.js`: web worker that loads Pyodide and runs a ticket's tests on the learner's code. Infinite loops are stopped by a timeout that restarts the worker.
- `lib/runner/tracer.py`: the 🐞 Step through debugger. Re-runs one check with `sys.settrace` in the worker and records each step in the learner's code (line, variables, call stack, printed output; max 300 steps). `lib/debugger/timeline.ts` turns steps into captions and changed-variable highlights; `components/DebuggerPanel.tsx` replays them with the current line highlighted in the editor.
- `scripts/copy-assets.mjs`: copies Pyodide and Monaco from `node_modules` into `public/` (self-hosted, no CDN). Runs automatically before `dev` and `build`.
- `scripts/fetch-pyodide-packages.mjs`: npm's `pyodide` has only the core, so this downloads the extra packages we self-host (`lib/runner/pyodide-packages.json`, today numpy) from the official Pyodide CDN for the pinned version (`https://cdn.jsdelivr.net/pyodide/v<version>/full/`, the loader's own default), checks each sha256 against `pyodide-lock.json` and puts the wheel in `public/pyodide/`. Runs after copy-assets. Offline it logs `skipped numpy` and the build goes on; `PYODIDE_PACKAGES_REQUIRED=1` (CI) makes that an error. A ticket opts in with `packages: [numpy]` in ticket.yaml: the worker then calls `loadPackage` once while warming up (from our origin, never the CDN); tickets without it never load numpy.
- `scripts/sw.template.js` → `public/sw.js` (generated by `copy-assets.mjs`, production builds only): a service worker that caches Pyodide, Monaco and the runner on the device, so second visits are fast and opened tickets work offline. Measurements in [`docs/research/mobile-performance.md`](docs/research/mobile-performance.md).
- `lib/progress/store.ts`: progress in `localStorage`, through `lib/progress/persist.ts` (pure, unit-tested). A write that fails (storage full or blocked) shows a warning under the top bar (`components/SaveNotice.tsx`) instead of failing silently. A save this version can't read (damaged, from a newer version, no version) is copied to `devjourney:progress:unreadable:v1` before anything overwrites it; if no copy can be kept, nothing is written over it. Settings offers the copy for download, then deletion. Editor typing is written 400 ms after the last keystroke, and at once when the tab is hidden or closed. `lib/game/rules.ts`: XP, ranks, streaks, badges, leaderboard.

## Licence

- **Code**: [MIT](LICENSE). This includes the Python inside the lessons.
- **Lessons** (the written material in `content/` and the lab guides): [CC BY 4.0](LICENSE-CONTENT). Reuse and change them, also commercially, as long as you give credit.
- **Work by others** keeps its own licence: the isometric helpers in `lib/lab/iso.ts` (MIT), the skills in `.claude/skills/` (see `THIRD_PARTY.md` there), and the packages that npm installs or the build copies into the site, such as Pyodide, Monaco and numpy.
