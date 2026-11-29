# World bible: Pendant

Where the story happens, how work arrives, and what the game's mechanics are called inside it. People: `cast.md`. Voice and glossary: `style-guide.md`. Files still set at Orbit Orders: `pendant-migration.md`. If a ticket needs something this page lacks, add it here first.

**The promise:** nothing runs on the real arm until you sign for it.

## The place

Pendant is a shared robotics teaching lab on the second floor of an old textile mill in Coimbatore. The ground floor is a fabrication shop and a tyre godown; Pendant rents the second floor and the basement. Tall windows, a teak floor with bolt holes where the looms stood, crates of wooden bobbins in the stairwell.

Coimbatore is a town of pump makers, machine shops and engineering colleges: parts are a scooter ride away, and so are students. Name a place when a ticket needs it (the Avinashi Road traffic, a power cut at 4 p.m.), never to decorate. Nobody explains a Tamil word or the filter coffee.

The name is the teach pendant, the handheld box with an e-stop that every robot ships with.

## What Pendant does

Students across India can't buy a UR5e, so Pendant rents them time on one. They write a job (a Python program for one of the lab's machines), test it in sim and submit it through the booking page. The arms run the queue unattended, 10 p.m. to 6 a.m. In the morning the student gets a log, a video and a result.

Unattended means somebody read the job first. There are more jobs than staff, so Byte pre-checks every one and proposes fixes. A person signs each job before it goes in the queue. That person is you, a new lab assistant.

**Who books jobs**

- Students from colleges all over the country: final-year teams, master's students, a first-year on a Sunday. Never name a college; a city is enough ("a team in Madurai").
- Teachers booking a slot for a class (the teacher dashboard is their side of the booking page).
- Pendant's staff: Dev's farm runs, Rosa's calibration routines.

**Honesty.** The arms are fiction. Everything the reader runs, runs in their browser. No copy may suggest a reader's code reaches a physical robot.

## The machines

| Machine | What it is | Nickname |
|---|---|---|
| **Arm 1** | A two-link teaching arm, hobby servos on plywood, by the windows | Grabby (Rosa built it) |
| **Arm 2** | A 3-DOF desktop arm with a two-finger gripper | none |
| **The UR5e** | A six-joint industrial arm in a fenced cage, light curtain at the gate | none |
| **The farm** | A basement rack of PCs running MuJoCo. Every job runs here in sim first; the AI tracks train here | the farm |
| **The camera mast** | A camera on a steel pole beside the cage | the mast |

## The spaces

Each track lives in one space; a space can hold several seasons. Numbers are the robotics module order; season ids are today's folders.

| Space | What's there | Modules and tracks | Seasons now |
|---|---|---|---|
| **The bench room** | Arm 1, the servo bench, a soldering station, the kettle | Python foundations: the beginner seasons, rewritten so every line of code is robotics code (servo angles, joint logs, the job queue); the Python for robotics bridge; the Arm 1 taster | s01 to s05, s39, s40 |
| **The arm room** | Arm 2, a granite surface plate, a cardboard frame triad Rosa taped together | 1 Transforms. 2 Forward kinematics. 3 Inverse kinematics. The UR5e model is on the screens; the arm itself is through the mesh next door | s41, s42, s44 |
| **The cage** | The UR5e, the light curtain, a force sensor on the wrist | 4 Velocity kinematics. 5 Dynamics. 6 Control, including force and impedance control | s43, then new |
| **The clutter table** | A second table inside the cage, loaded with bobbin crates, bins and a fixture nobody will move | 7 Motion planning | new |
| **The camera mast** | The mast, calibration targets, the tag board | 8 Vision-based control: calibration, hand-eye, visual servoing | new |
| **The farm** (basement) | The sim rack, a whiteboard of reward curves, a fan | AI tracks, in this order: reinforcement learning for manipulators; vision and deep learning (trained on the mast's recordings); imitation learning (demos recorded on the teach pendant); ML foundations | new (s40 t06 to t08 are a preview) |
| **The halt tray** | A wire tray on Lakshmi's desk | The Bug Bounty board | s50 |
| **The run sheet desk** | Lakshmi's desk and the bound register | The final exam | s99 |

Rooms open by the rules the content already has (`requires`, `requires_any`, `opens`, `chain`). A pass level never opens a room; see Ranks.

## How work arrives

Every ticket is a job, or something that went wrong with one.

- **A job that would fail.** It drives the UR5e into the table, sends degrees where the servo library wants radians, asks Arm 2 for a pose out of reach.
- **Sim says yes, the arm says no.** It passes on the farm and stops at a joint limit, or reaches 6 mm short.
- **The lab drifts.** Arm 2 reads 31° at joint 2 after a power cut; the protractor says 34°. The mast was knocked during the Saturday clean.
- **Byte's pre-check.** Byte flags a job and proposes a fix. Sometimes the fix is right.
- **A gain that doesn't travel.** A PID gain that holds Arm 1 steady shakes the UR5e.
- **A policy that cheats.** 94% on the farm by exploiting the sim's friction, 12% on the real arm.
- **A deadline.** A final-year demo at 10 a.m. Thursday, and the queue ran over.

**Incidents** come from **the queue**, the lab's machine log, one fact per line:

```
JOB 2207 UR5e HALT joint_limit J5 02:14
```

Senthil adds the human detail; Lakshmi adds the decision. An incident's countdown is a real deadline: the next queue, a demo, a class at 9 a.m.

## Signing: what the game's flow means here

The mechanics don't change, only their names. Saved progress, ids and state names (`solved`, `merged`) stay; no save is migrated.

| The game does | At Pendant it is |
|---|---|
| A season | A **run sheet**: one page of the register, one per module |
| A ticket | A **job**: one numbered line on the run sheet |
| Run tests (CI checks) | **Sim checks**, run on the farm. Still green and red, still checks only |
| A failing check | The job would fault. You can't sign it |
| Solving a bug or feature ticket (the merge) | **Signing off**: your name on the line, the time printed, stamp `SIGNED`. "Signed 12:31. Runs in tonight's queue." |
| A read ticket | Reading a job before anyone signs it. Stamp `READ` |
| A review ticket | **Checking** a student's job or Byte's fix line by line. A false alarm holds back a job that was fine, so it costs XP. Stamp `CHECKED` |
| An incident | A **halt** from the queue, against the clock. Stamp `CLEARED` |
| Byte suggests a change | Byte's **pre-check**: a note and a diff on the job. Accept, Reject and Edit it myself keep their labels |
| The quiz after merging | Lakshmi's three questions before she countersigns |
| The flow combo | Clean signatures in a row: first try, no hints |
| Team chat reacting to what you shipped | The **Real** column: next morning, the lab chat reports how the job ran |
| Performance review | Lakshmi's **pass review** at the end of each run sheet |
| The leaderboard | The **signing board** on the lab wall |
| Merge rights | **Signing rights**. "Byte doesn't sign" is a lab rule (Rule 4) |

The run sheet's columns: Job no., Arm, Submitted by, Sim, Real, Checked by.

## Ranks: the lab pass

Your rank is the level printed on your lab pass: what you may sign, not where you may go. Ids and thresholds are exactly those in `lib/game/rules.ts`; only `title` and `icon` change.

| id | minXp | Title | What it means | Lakshmi, on promotion |
|---|---|---|---|---|
| `intern` | 0 | **Visitor** | You sign the visitors' book and watch | (none: the first rank) |
| `trusted-intern` | 700 | **Bench Pass** | You may sign jobs for Arm 1 | "Bench pass. Arm 1 jobs are yours to sign from today." |
| `junior` | 2800 | **Sim Pass** | You may sign farm runs and Arm 2 jobs. Lands at the end of your first month | "One month. Sim pass, and your name goes on the farm rota." |
| `mid` | 7000 | **Arm Pass** | You may sign UR5e jobs, with a second signature | "Arm pass. The UR5e queue needs two names. One of them can be yours." |
| `senior` | 15000 | **Night Signer** | You may approve unattended runs alone | "Night signer. Rule 4 still applies. Now it applies to you." |

Icons are the visual designer's call; the identity's list offers a lab pass, servo horn, server rack, teach pendant and pen nib.

## The daily rhythm

- **6 a.m.** The queue closes. Senthil writes the handover: what ran, what halted.
- **8:30 a.m. The morning check.** Rosa checks three joints against the protractor before anyone signs. Your warm-up is the same habit: up to three quick questions. Each carries a calibration sticker with a due date: right first try and the date moves out (1, 3, 7, 14 days), a miss and it is due tomorrow. "Made for you" questions are the joints that drifted last time.
- **The day.** Jobs to check, Byte's pre-checks to accept or strike out, halts to clear.
- **10 p.m.** Signed jobs go into the queue.
- **Streaks** are your lines in the gate register: one per day you check in, by doing a warm-up or working a job. The register forgives one blank line.

The lab chat is **#second-floor**. The pager is now the queue.

## The halt tray (was the Bug Bounty board)

Jobs that halted overnight land in a wire tray on Lakshmi's desk with only the queue line on them. Working out what kind of fault it was is the job. Mechanics unchanged: no lesson or concept label, hints allowed, each card opens once the job that taught its fault is signed (`requires`), and once signed it turns over ("This was an off-by-one bug.") with a link to that lesson. It never blocks anything.

## The final: the night you sign alone

Lakshmi and Rosa are at a conference in another city. Byte has pre-checked the night queue for a part of the lab's code you have never opened, and you are the only signer. No hints, no lesson, no Byte suggestions, gated as now (`final: true`). Three jobs. Nobody checks Byte's work tonight except you.

The certificate is a page of the register with your signature on the last line, countersigned by Lakshmi. A game certificate; it must never look academic.

**Never** name a real university, course or lecturer.
