// Shapes of season/ticket content as the web app sees it.
// Mirrors the files in content/ (see docs/PROJECT_BRIEF.md section 4).

export type TicketType = "bug" | "feature" | "incident" | "review" | "read";
export type Level = "intern" | "junior" | "mid" | "senior";

export type Question = {
  prompt: string;
  choices: string[];
  answer: number; // 0-based index into choices
  explain: string;
};

/** What a lesson step rests on: an earlier step of the same lesson, or a fact taught by an earlier ticket. */
export type LessonBasis = { step: string; title: string } | { ticket: string; title: string; fact: string };

/**
 * A step-by-step lesson (lesson.yaml), shown in place of concept.md: a warm-up that finds what
 * the learner already holds, then one reasoning step at a time, each closed by one check.
 */
export type SteppedLesson = {
  warmup: { intro: string; questions: (Question & { review: { id: string; title: string } })[] };
  steps: { id: string; title: string; body: string; /** A live figure under the text (an id in lib/figures). */ figure?: string; buildsOn: LessonBasis[]; check: Question }[];
  /** Optional: one harder check after the last step, combining what the steps taught. */
  challenge?: Question;
};

/** One real problem in a review ticket's pull request (from review.yaml). */
export type ReviewIssue = {
  /** Path of a PR file, e.g. "app/tips.py". */
  file: string;
  /** 1-based line number the learner should flag. */
  line: number;
  /** Other lines that also count as finding this issue (e.g. a line right next to it). */
  alsoLines: number[];
  explain: string;
};

/** The pull request a `review` ticket asks the learner to review (review.yaml + pr/). */
export type Review = {
  title: string;
  author: string;
  description: string;
  /** Changed files as full file text after the change, in the order review.yaml lists them. */
  files: { path: string; text: string }[];
  issues: ReviewIssue[];
  /** True if the PR is merged as-is after the review, so the next ticket's code includes it. */
  merged: boolean;
};

/** Extra content for an `incident` ticket. */
export type Incident = {
  /** Production logs / stack trace (logs.txt). */
  logs: string;
  /** Fix it within this many minutes for the speed bonus. Never blocks the ticket. */
  timeLimitMinutes: number;
};

/** Byte (the office AI) proposes a change to one editable file (byte.yaml `suggestion`). */
export type ByteSuggestion = {
  /** One of the ticket's files_editable. */
  file: string;
  /** Exact text in the starter file (appears exactly once there). */
  find: string;
  /** Byte's proposed code for that text. */
  replace: string;
  /** True if starter + replacement passes the ticket's tests (verified by the validator). */
  correct: boolean;
  /**
   * Correct as far as it goes: it fixes part of the problem and the learner
   * finishes the rest (some checks still fail after accepting, on purpose).
   */
  partial?: true;
  /** Byte's one-line pitch. */
  says: string;
  /** Why it's right or wrong; shown once the learner has decided (and checked). */
  explain: string;
  /**
   * "Decide before evidence": when set, the learner must pick Accept/Reject AND the
   * reason (one of `choices`) before Byte's code is applied or any verdict is shown.
   */
  why?: ByteWhy;
};

/** byte.yaml `suggestion.why`: three reasons, one right. */
export type ByteWhy = {
  choices: string[];
  /** 0-based index of the right reason. */
  answer: number;
};

// ---------- Extra task formats (formats.yaml) ----------

/** "Predict the output": guess what a short snippet prints, then run it. */
export type PredictTask = {
  code: string;
  question: string;
  /** Exactly what the code prints (verified by the validator). */
  answer: string;
  /** Optional multiple choice; one of them equals `answer`. Free text otherwise. */
  choices?: string[];
  explain: string;
};

/** "Break Byte's code": find an input where Byte's function breaks the spec. */
export type BreakItTask = {
  /** Byte's pitch, e.g. "Tested it on 900, 3. Works!" */
  says: string;
  /** Byte's (buggy) function. */
  code: string;
  /** The spec in plain English. */
  spec: string;
  /** e.g. "split_bill({input})"; {input} is what the learner types. */
  call: string;
  /** What to type, e.g. "total_cents, people". */
  inputHint: string;
  /** Code the check needs (e.g. a spec predicate); "" if none. */
  helpers: string;
  /** Python expression: true when Byte's `result` meets the spec for {input}. */
  check: string;
  /** Does a crash in Byte's code count as breaking it? */
  crashCounts: boolean;
  /** An input where Byte's code is fine (Byte's own test). The counterexample is never shipped. */
  normalInput: string;
  /** Nudge after an input that doesn't break it. */
  miss: string;
  explain: string;
};

/** One line of a Parsons puzzle. Only distractors carry an `explain`. */
export type ParsonsBlock = { id: number; text: string; explain?: string };

/** "Put the lines in order" (Parsons puzzle) with Byte's wrong lines mixed in. */
export type ParsonsTask = {
  goal: string;
  /** Every line (correct ones and distractors), already shuffled; `id` is the position here. */
  blocks: ParsonsBlock[];
  /** Asserts run after the learner's program ("" if none). */
  check: string;
  /** What the program + check must print, if set. */
  expectedOutput?: string;
  explain: string;
};

/**
 * "Trace table": predict each watched variable's value, step by step. The real values
 * are never shipped: "Check" traces the code in Python (lib/runner/formats.py).
 */
export type TraceTask = {
  /** A short function and a call to it. */
  code: string;
  /** Variable names (the table's columns). */
  watch: string[];
  /** Rows to fill: one per line that gives a watched variable a new value. */
  rows: number;
  explain: string;
};

export type TaskFormatsContent = {
  predict: PredictTask[];
  breakIt: BreakItTask[];
  parsons: ParsonsTask[];
  /** Optional so older callers (and tests) can leave it out. */
  trace?: TraceTask[];
};

export type BytePromptVerdict = "good" | "vague" | "wrong";

/** One prompt the learner could send Byte, and what Byte would write back. */
export type BytePromptOption = {
  prompt: string;
  responseCode: string;
  verdict: BytePromptVerdict;
  feedback: string;
};

/** "Ask Byte" card (byte.yaml `prompt`): pick the prompt that gets useful code. */
export type BytePrompt = {
  goal: string;
  options: BytePromptOption[];
  /** 0-based index of the best (only "good") option. */
  best: number;
};

export type ByteContent = { suggestion?: ByteSuggestion; prompt?: BytePrompt };

export type Ticket = {
  /** e.g. "s01-t01" (from ticket.yaml) */
  id: string;
  /** folder name, e.g. "t01-welcome" */
  slug: string;
  seasonId: string;
  /** 1-based position within the season */
  number: number;
  title: string;
  type: TicketType;
  level: Level;
  track: string;
  concepts: string[];
  newConcept: string;
  estimatedMinutes: number;
  testsVisible: boolean;
  filesEditable: string[];
  story: string;
  /** Short lesson on the ticket's new concept (concept.md), if any. */
  concept: string | null;
  /** The same lesson step by step, with checks (lesson.yaml), if the ticket has one. */
  steppedLesson?: SteppedLesson;
  hints: string[];
  questions: Question[];
  /** path -> file contents. The reference solution is never sent to the browser. */
  starter: Record<string, string>;
  tests: Record<string, string>;
  /**
   * ticket.yaml `packages`: Pyodide packages (self-hosted, lib/runner/pyodide-packages.json)
   * the worker loads before running this ticket's code, e.g. ["numpy"]. Absent: none.
   */
  packages?: string[];
  /** Only on `review` tickets. */
  review?: Review;
  /** Exam walkthrough (walkthrough.yaml): a paper-style problem solved one checked step at a time. */
  walkthrough?: Walkthrough;
  /** Only on `incident` tickets. */
  incident?: Incident;
  /** Byte's suggestion and/or prompt card (byte.yaml), if any. */
  byte?: ByteContent;
  /** Extra task formats (formats.yaml), if any. */
  formats?: TaskFormatsContent;
  /**
   * True on the final exam's tickets (season.yaml `final: true`): no hints, no
   * lesson, no Byte, no concept label. Absent everywhere else.
   */
  final?: true;
  /**
   * ticket.yaml `tutorial: true`: Byte's suggestion here is a practice round (the
   * first tickets). The decision is recorded but left out of the human-in-the-loop score.
   */
  tutorial?: true;
  /**
   * Side-quest ("mystery bug") tickets of the Bug Bounty board (an off-chain season
   * that isn't the final): no concept label or lesson until solved. Absent elsewhere.
   */
  bounty?: BountyInfo;
  /**
   * Tickets of a side floor (an off-chain season opened as a whole by season.yaml
   * `requires`, e.g. the Robotics Lab): the floor's name and icon. Absent elsewhere.
   */
  sideFloor?: { title: string; icon: string };
  /** The season sets `lesson: long` (a deep floor): the lesson is a longer read (Intuition, maths, example...). */
  deepLesson?: true;
};

/** What a Bug Bounty ticket reveals once solved, and what opens it. */
export type BountyInfo = {
  /** e.g. "off-by-one": "This was an off-by-one bug". Defaults to the concept's label. */
  bugKind: string;
  /** The ticket that taught the concept (ticket.yaml `requires`): it opens this one, and its lesson is linked. */
  requires: { id: string; title: string } | null;
};

/** A 2-minute daily code-reading challenge (content/warmups/*.yaml). */
export type Warmup = {
  id: string;
  title: string;
  concept: string;
  /** Ticket id that must be solved first (it introduced the concept). */
  after: string;
  code: string;
  question: string;
  choices: string[];
  answer: number;
  explain: string;
};

export type Season = {
  id: string;
  slug: string;
  title: string;
  intro: string;
  /** false: off-chain (an unseen module, not part of the evolving codebase). Default true. */
  chain: boolean;
  /** true: the final exam ("Byte's Week Alone"). Default false. */
  final: boolean;
  /** Side floors only (off-chain, not final): the ticket that opens the whole floor, e.g. "s01-t10". */
  requires?: string;
  /** Side floors only (season.yaml `requires_any`): the floor opens once ANY of these tickets is solved. */
  requiresAny?: string[];
  /** Side floors only (season.yaml `opens: start`): open from the first visit, e.g. the Python bridge. */
  opensAtStart?: boolean;
  /** Side floors only (season.yaml `any_order: true`): every ticket opens with the floor, in any order (exam practice). */
  anyOrder?: boolean;
  /** Side floors only: season.yaml `icon`. No longer drawn: the HQ uses the drawn set (FloorBoard sideFloorIcon). */
  icon?: string;
  /** Side floors only (season.yaml `short_title`): the name on the HQ board and the ticket chip, e.g. "Manipulators · M1". */
  shortTitle?: string;
  tickets: Ticket[];
};

// ---------- the skills check (content/assessment/skills-check.yaml) ----------

export type SkillsCheckKind = "predict" | "catch_input" | "spot_line" | "pick_answer";

/**
 * One question. What the validator uses to verify the answer (reference code,
 * the fixed line, asserts) stays on the server.
 */
export type SkillsCheckItem = {
  id: string;
  kind: SkillsCheckKind;
  prompt: string;
  /** The snippet to read (absent on pick_answer, whose choices are code). */
  code?: string;
  choices: string[];
  /** 0-based index into choices. */
  answer: number;
  explain: string;
};

export type SkillsCheck = { title: string; intro: string; items: SkillsCheckItem[] };

/**
 * What a walkthrough step asks for (walkthrough.yaml). Numbers are typed as plain numbers or
 * simple expressions (`sqrt(3)/2`, `-0.5`, `pi/4`); `tol` is the allowed absolute error per number.
 */
export type WalkAnswer =
  | { kind: "choice"; choices: string[]; answer: number }
  | { kind: "number"; answer: number; tol: number; unit?: string; also?: number[] }
  | { kind: "vector"; answer: number[]; tol: number; labels?: string[]; also?: number[][] }
  | { kind: "matrix"; answer: number[][]; tol: number; also?: number[][][] };

/** A typical wrong answer for a step and what it usually means (shown when the learner types it). */
export type WalkMistake = { answer: number | number[] | number[][]; say: string };

export type WalkStep = {
  id: string;
  title: string;
  /** What to work out on paper for this step (Markdown). */
  body: string;
  /** The question for the answer box. */
  ask: string;
  answer: WalkAnswer;
  /** Shown after the first wrong answer. */
  hint: string;
  mistakes: WalkMistake[];
  /** Shown once the step is right: the line the examiner wants to see. */
  explain: string;
  /** Pictures shown once the step is done (what the number means): raw viz items. */
  figures: unknown[];
};

/** One answer box of a mock paper (content/assessment/mock-exams/*.yaml), worth `marks`. */
export type MockPart = { id: string; ask: string; marks: number; answer: WalkAnswer; mistakes: WalkMistake[] };

export type MockQuestion = {
  id: string;
  title: string;
  /** The walkthrough ticket to revisit when marks are dropped here. */
  practice: string;
  practiceTitle: string;
  problem: string;
  parts: MockPart[];
  solution: string;
};

/** A timed mock exam paper (components/MockExam.tsx). Every answer is checked by `verify`. */
export type MockExam = { id: string; title: string; minutes: number; intro: string; questions: MockQuestion[]; total: number; verify: string };

export type Walkthrough = {
  /** The problem as it would appear on the paper (Markdown). */
  problem: string;
  /** Pictures and animations shown with the problem: raw viz items (lib/lab/viz.ts parseViz). */
  figures: unknown[];
  steps: WalkStep[];
  /** The complete worked answer, laid out for an examiner (Markdown). */
  solution: string;
  /** Python that recomputes every answer (the validator runs it): shown at the end as a check. */
  verify: string;
};

/** One flashcard (content/assessment/flashcards/*.yaml): a question, and the answer on the back (Markdown). */
export type FlashCard = { id: string; ticket: string; ticketTitle: string; front: string; back: string };
export type FlashDeck = { id: string; title: string; intro: string; cards: FlashCard[] };

/** A write-it-out derivation (content/assessment/derivations/*.yaml): solved on paper, self-marked. */
export type RubricLine = { text: string; marks: number };
export type Derivation = { id: string; ticket: string; ticketTitle: string; title: string; marks: number; problem: string; rubric: RubricLine[]; answer: string };
export type DerivationSheet = { id: string; title: string; intro: string; questions: Derivation[] };

/** One line of a listen-along episode, spoken by one of the show's voices. */
export type PodcastLine = { who: string; say: string };
export type PodcastEpisode = { id: string; ticket: string; ticketTitle: string; title: string; lines: PodcastLine[] };
/** Listen-along episodes (content/assessment/podcasts/*.yaml), read aloud by the browser. */
export type PodcastShow = { id: string; title: string; intro: string; voices: string[]; episodes: PodcastEpisode[] };
