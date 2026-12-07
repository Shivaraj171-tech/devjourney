# Phase 0 test plan: one idea, real learners

The prototype at `/prototype/fk2r/` teaches one idea, forward kinematics of a two-link
arm, in the five-step shape from the rebuild plan (Touch, Predict, Explain, Code,
Recall) with the two dials (explanation depth, task size). This plan says who tries it,
how, what to watch and what result would change the plan.

**What this test can and cannot show.** With 6 to 9 people it can show where real
learners get stuck, whether they use the dials, and whether touch-first obviously helps
or obviously hurts. It cannot prove that touch-first is better: differences between two
groups of 3 or 4 people are anecdotes. Treat the numbers on the results page as notes,
not statistics.

## Who

Six to nine people, two or three from each group:

| Group | Who fits | Default dials |
| --- | --- | --- |
| School | Ages about 13 to 17, has typed some code (Scratch alone is not enough) | Idea, change a number |
| College | Engineering students who have met or will meet manipulators | Maths, write it |
| Working | Adults moving into robotics, or curious self-learners | Maths, fix a function |

The dials are only starting points; everyone can change both.

Avoid people who already know forward kinematics well. They finish fast and teach us
little.

## Consent

- Tell each tester what the test is, how long it takes (20 to 30 minutes, then 5
  minutes two days later), that you will watch and take notes, and that they can stop
  at any time.
- For anyone under 18, get a parent's or guardian's consent first, and have the parent
  nearby or reachable during the session.
- Nothing personal is collected by the page: a chosen nickname, a coarse group, what
  was clicked and when. The code they type is never stored or sent. Tell them this.
- Results codes come back to you by whatever channel you used to invite them. Keep
  your notes and codes private, and delete them once Phase 0 is decided.
- I am not a lawyer. For anything beyond this small, in-person test with consent,
  check India's DPDP Rules (children's data needs verifiable parental consent) with
  one.

## Balancing the order

Half the testers get touch first, half read first. Set the order yourself with the link
so each group is split:

- Touch first: `/prototype/fk2r/?order=touch`
- Read first: `/prototype/fk2r/?order=read`

Without `?order=` the page tosses a coin, which can leave a group lopsided with this few
people.

Use `?tester=1` only for your own dry run: it opens Recall straight away.

## The session (20 to 30 minutes)

1. Open the link on the tester's own device if possible (laptop preferred; note it if
   they use a phone).
2. Ask them to think aloud. Do not help unless they are stuck for more than about two
   minutes; note when you helped and what you said.
3. Let them go through the steps in the order given. They may jump between tabs; note
   when they do.
4. At the end, open "My results code" with them and have them send you the code.

### What to watch

- **Touch**: Do they drag the arm or use the sliders? Do they notice the numbers?
  How long until both goals are done? Any surprise when q2 is relative to the upper arm?
- **Predict**: Which question do they get wrong? What do they say before picking?
- **Explain**: Do they change the depth? Do they open the primer? Do they read or skim?
- **Code**: Which task do they pick, and do they switch? Where do they get stuck? Do
  the arm drawings under the checks help them find the bug?
- **Overall**: Moments of delight or frustration, words they did not know, anything
  they say about wanting more or less explanation.

Write notes against the clock, for example "12:40 stuck on radians".

## Two days later (5 minutes)

Ask them to reopen the same link in the same browser, with no notes and no looking
anything up. Recall opens 2 days after they solved the code. Four questions; "Not sure"
is a fine answer. Then they send a second results code.

If they used a different browser or cleared it, their progress is gone: note it, and
still ask the four questions by hand.

## Reading the results

Paste every code into `/prototype/results/`. It keeps the latest code per tester and
shows minutes per step, goals reached, predictions, depths and task chosen, runs,
whether they solved it, and recall.

Note that predictions mean different things in the two orders: read-first testers have
already seen the formula. Compare recall instead, together with your notes.

## Gate A: go, change or stop

Decide with your notes, not the table alone.

- **Go** (start Phase 1 in this shape) if most testers in every group finish the Code
  step without help that gave away the answer, the Touch step does not confuse anyone
  for long, and touch-first testers do at least as well on Recall as read-first ones.
- **Change** before Phase 1 if one step is a clear wall (for example most people stall
  in Code), or if almost nobody touches the dials. The rebuild plan's response to unused
  dials is to let the next-step engine set them and show one line on why.
- **Stop touch-first as the default** if read-first testers clearly recall more, or
  testers say touching first felt like a waste of time. Keep the arm as an option.

If the result is unclear, which is likely with this few people, run a second round of
3 to 6 testers with whatever you changed before deciding.

## Before the first tester

- [ ] Do a full dry run yourself with `?tester=1`, including Recall and the results page.
- [ ] Check the page on the device type most testers will use.
- [ ] Decide how testers send you their code (a message is fine).
- [ ] Print or copy the "What to watch" list for your notes.

## Lesson 2 and the Level 1 page

Level 1 now has a second lesson in the same shape, inverse kinematics
(`/prototype/ik2r/`), and a page listing both (`/prototype/`). Lesson 2 keeps its
own progress, so a tester can do both. If you test it, use the same order links
(`?order=touch` or `?order=read`) and the same results page: it has a Lesson column
and a filter. Treat lesson 2 as a second, separate small test, not more data for
lesson 1.
