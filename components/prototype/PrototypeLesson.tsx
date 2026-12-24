"use client";
// Phase 0 prototype: one idea (two-link forward kinematics) in the five-step shape,
// Touch, Predict, Explain, Code, Recall, with two dials: how deep the explanation goes
// and how big the coding task is. Everything a tester does is logged in this browser
// only (lib/prototype/session.ts); at the end they copy a results code and send it back.
// Hosts can fix the step order with ?order=touch|read; ?tester=1 opens Recall early.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Arm2RExplorer, { type Arm2RGoal } from "@/components/Arm2RExplorer";
import CodeEditor from "@/components/CodeEditor";
import FkMathExplainer from "@/components/prototype/FkMathExplainer";
import IkMathExplainer from "@/components/prototype/IkMathExplainer";
import LineMathExplainer from "@/components/prototype/LineMathExplainer";
import LabViewer from "@/components/LabViewer";
import Markdown from "@/components/Markdown";
import TestResults from "@/components/TestResults";
import { onRadioGroupKeyDown, radioTabIndex } from "@/components/radioGroup";
import { listChecks } from "@/lib/content/checks";
import { parseNumber } from "@/lib/game/walkthrough";
import { fk, rad, type V2 } from "@/lib/lab/arm2r";
import type { Explore2RItem } from "@/lib/lab/viz";
import type { ProtoLesson } from "@/lib/prototype/load";
import {
  addEvent,
  codeKey,
  defaultDials,
  encodeSession,
  newSession,
  parseSavedCode,
  parseSession,
  pickOrder,
  recallDueAt,
  recallOpen,
  stepOrder,
  storageKey,
  type Depth,
  type Group,
  type ProtoEvent,
  type ProtoSession,
  type Step,
  type Task,
} from "@/lib/prototype/session";
import { PythonRunner, type LoadProgress } from "@/lib/runner/client";
import { loadingView } from "@/lib/runner/loadProgress";
import type { RunResult } from "@/lib/runner/types";
import { useIsClient } from "@/lib/useIsClient";

const STEP_LABEL: Record<Step, string> = { touch: "Touch", predict: "Predict", explain: "Explain", code: "Code", recall: "Recall" };
const STEP_HINT: Record<Step, string> = {
  touch: "Move the arm. No reading yet.",
  predict: "Guess, then watch.",
  explain: "Why it works, at your depth.",
  code: "Make Grabby's code right.",
  recall: "Four quick questions, from memory.",
};
const DEPTHS: { id: Depth; label: string; hint: string }[] = [
  { id: "idea", label: "The idea", hint: "a picture, no formulas" },
  { id: "maths", label: "The maths", hint: "the formula and a check" },
  { id: "proof", label: "The proof", hint: "why the formula must be true" },
];
const TASKS: Task[] = ["change", "fix", "write"];
const GROUPS: { id: Group; label: string }[] = [
  { id: "school", label: "At school" },
  { id: "college", label: "At college or university" },
  { id: "working", label: "Working, or something else" },
];

const btn = "rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-100 hover:border-slate-400 disabled:opacity-50";
const btnMain = "rounded-lg bg-signal px-4 py-2 text-sm font-bold text-slate-950 hover:brightness-110 disabled:opacity-50";

const GROUP_KEY = "devjourney:prototype:group";
function readGroup(): Group | null {
  try {
    const g = localStorage.getItem(GROUP_KEY);
    return GROUPS.some((x) => x.id === g) ? (g as Group) : null;
  } catch {
    return null;
  }
}
function saveGroup(g: Group) {
  try {
    localStorage.setItem(GROUP_KEY, g);
  } catch {
    /* private mode: the learner just picks again next time */
  }
}

function readSaved(lessonId: string): ProtoSession | null {
  try {
    const s = parseSession(localStorage.getItem(storageKey(lessonId)));
    return s?.lesson === lessonId ? s : null;
  } catch {
    return null; // storage is blocked
  }
}

/** The learner's code for each task size: what they last typed here, else the starter. */
function readCode(lesson: ProtoLesson): CodeState {
  const { tasks, file } = lesson.code;
  const starter: CodeState = { change: tasks.change.starter[file], fix: tasks.fix.starter[file], write: tasks.write.starter[file] };
  try {
    return { ...starter, ...parseSavedCode(localStorage.getItem(codeKey(lesson.id))) };
  } catch {
    return starter;
  }
}

type NextLesson = { id: string; title: string } | null;

export default function PrototypeLesson({ lesson, next = null }: { lesson: ProtoLesson; next?: NextLesson }) {
  const isClient = useIsClient();
  // Everything below reads localStorage and the URL, so it renders in the browser only.
  if (!isClient) return <p className="mx-auto max-w-3xl px-4 py-6 text-slate-300">Loading the lesson…</p>;
  return <Lesson lesson={lesson} nextLesson={next} />;
}

function Lesson({ lesson, nextLesson }: { lesson: ProtoLesson; nextLesson: NextLesson }) {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const tester = params.get("tester") === "1";
  const [session, setSession] = useState<ProtoSession | null>(() => readSaved(lesson.id));

  const save = useCallback((s: ProtoSession | null) => {
    setSession(s);
    try {
      if (s) localStorage.setItem(storageKey(lesson.id), JSON.stringify(s));
      else {
        localStorage.removeItem(storageKey(lesson.id));
        localStorage.removeItem(codeKey(lesson.id));
      }
    } catch {
      /* storage is blocked or full: the lesson still works, it just won't remember */
    }
  }, [lesson.id]);

  if (!session) {
    const start = (nickname: string, group: Group) => {
      const now = Date.now();
      // Real learners always get the touch-first shape; the coin toss is only for testers comparing the two orders.
      const order = pickOrder(params.get("order"), tester ? Math.random() : 0);
      save(addEvent(newSession(lesson.id, nickname, group, order, now), { t: now, k: "step", step: stepOrder(order)[0] }));
    };
    return <Setup lesson={lesson} onStart={start} tester={tester} />;
  }
  return <Steps lesson={lesson} session={session} save={save} tester={tester} nextLesson={nextLesson} />;
}

function Setup({ lesson, onStart, tester }: { lesson: ProtoLesson; onStart: (nickname: string, group: Group) => void; tester: boolean }) {
  // Learners only pick where they are starting from; testers also give a nickname for their results code.
  const [nick, setNick] = useState(tester ? "" : "learner");
  // The answer is remembered from the last lesson, so each new lesson only needs a press of Start.
  const [group, setGroup] = useState<Group | null>(() => readGroup());
  return (
    <div className="mx-auto max-w-3xl px-4 py-6" data-testid="proto-setup">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Level 1 · Robot thinking</p>
      <h1 className="font-display text-3xl font-bold text-ink">{lesson.title}</h1>
      <p className="mt-3 text-slate-300">{lesson.intro}</p>
      <div className="mt-5 rounded-lg border border-rule p-4 text-sm text-slate-300">
        {tester ? (
          <p>
            You are helping test a new way to learn. It takes about 20 to 30 minutes, with a short recall check at the end. Everything you do stays in this browser.
            At the end you copy a short code and send it to the person who invited you. It holds what you clicked and how long each part took, never the code you
            type.
          </p>
        ) : (
          <p>
            About 20 to 30 minutes, ending with four quick questions to see what stuck. No account needed: your progress stays in this browser.
          </p>
        )}
      </div>
      <form
        className="mt-5 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (nick.trim() && group) {
            saveGroup(group);
            onStart(nick, group);
          }
        }}
      >
        {tester && (
        <label className="block text-sm text-slate-200">
          A nickname (not your real name)
          <input
            data-testid="proto-nick"
            value={nick}
            onChange={(e) => setNick(e.currentTarget.value)}
            maxLength={40}
            className="mt-1 block w-full max-w-xs rounded border border-slate-600 bg-transparent px-2 py-1.5 text-slate-100"
          />
        </label>
        )}
        <fieldset>
          <legend className="text-sm text-slate-200">Where are you starting from?</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {GROUPS.map((g) => (
              <label key={g.id} className={`${btn} cursor-pointer ${group === g.id ? "border-signal" : ""}`}>
                <input type="radio" name="group" className="sr-only" checked={group === g.id} onChange={() => setGroup(g.id)} data-testid={`proto-group-${g.id}`} />
                {g.label}
              </label>
            ))}
          </div>
        </fieldset>
        <button type="submit" className={btnMain} disabled={!nick.trim() || !group} data-testid="proto-start">
          Start
        </button>
      </form>
    </div>
  );
}

function Steps({
  lesson,
  session,
  save,
  tester,
  nextLesson,
}: {
  lesson: ProtoLesson;
  session: ProtoSession;
  save: (s: ProtoSession | null) => void;
  tester: boolean;
  nextLesson: NextLesson;
}) {
  const order = stepOrder(session.order);
  const lastOpened = [...session.events].reverse().find((e): e is Extract<ProtoEvent, { k: "step" }> => e.k === "step");
  const [step, setStep] = useState<Step>(lastOpened?.step ?? order[0]);
  const sessionRef = useRef(session);
  useEffect(() => {
    sessionRef.current = session;
  }, [session]);
  const log = useCallback(
    (e: NewEvent) => {
      const next = addEvent(sessionRef.current, { ...e, t: Date.now() } as ProtoEvent);
      sessionRef.current = next;
      save(next);
    },
    [save],
  );
  const open = (s: Step) => {
    if (s === step) return;
    setStep(s);
    log({ k: "step", step: s });
    window.scrollTo({ top: 0 });
  };
  const idx = order.indexOf(step);
  const next = order[idx + 1];
  // The editor text lives here, not in the Code step, so peeking at Explain and coming back keeps it.
  // It is saved in this browser too, so a reload keeps it. It is never part of the results code.
  const [code, setCode] = useState<CodeState>(() => readCode(lesson));
  const firstCode = useRef(code);
  useEffect(() => {
    if (code === firstCode.current) return; // nothing typed yet
    try {
      localStorage.setItem(codeKey(lesson.id), JSON.stringify(code));
    } catch {
      /* storage is blocked or full: the code stays in this tab only */
    }
  }, [code, lesson.id]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6" data-testid="proto-lesson" data-order={session.order} data-step={step}>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Level 1 · {lesson.idea}</p>
      <h1 className="font-display text-3xl font-bold text-ink">{lesson.title}</h1>

      <nav aria-label="Steps" className="mt-4">
        <ol className="grid grid-cols-5 gap-1.5">
          {order.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => open(s)}
                aria-current={s === step ? "step" : undefined}
                data-testid={`proto-tab-${s}`}
                className={`h-full w-full rounded-lg border px-1.5 py-1.5 text-left text-xs sm:px-2 ${s === step ? "border-signal bg-signal/10 text-ink" : "border-rule text-slate-300 hover:border-slate-500"}`}
              >
                <span className="num block text-slate-400 sm:inline">{i + 1}</span> <span className="font-semibold">{STEP_LABEL[s]}</span>
                <span className="hidden text-slate-400 sm:block">{STEP_HINT[s]}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <section className="mt-6" aria-label={STEP_LABEL[step]}>
        {step === "touch" && <Touch lesson={lesson} session={session} log={log} />}
        {step === "predict" && <Predict lesson={lesson} session={session} log={log} />}
        {step === "explain" && <Explain lesson={lesson} session={session} log={log} />}
        {step === "code" && <Code lesson={lesson} session={session} log={log} code={code} setCode={setCode} />}
        {step === "recall" && <Recall lesson={lesson} session={session} log={log} tester={tester} />}
      </section>

      {next && (next !== "recall" || (step === "code" && session.solvedAt !== null)) && (
        <div className="mt-6">
          <button type="button" className={btnMain} onClick={() => open(next)} data-testid="proto-next">
            Next: {STEP_LABEL[next]}
          </button>
        </div>
      )}
      {step === "code" && (
        <p className="mt-6 text-sm text-slate-300">
          {session.solvedAt ? "" : "The last step, Recall, opens once every check is green."}
        </p>
      )}
      {step === "code" && session.solvedAt !== null && !session.events.some((e) => e.k === "solved" && e.task !== "change") && (
        <p className="mt-3 text-sm text-slate-300" data-testid="proto-go-further">
          You fixed the one number. To really own the idea, try the next size up: <strong>Fix a function</strong> or <strong>Write it yourself</strong>.
        </p>
      )}
      {session.solvedAt && nextLesson && (
        <p className="mt-3 text-sm text-slate-200" data-testid="proto-next-lesson">
          Ready for more?{" "}
          <Link href={`/prototype/${nextLesson.id}/`} className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
            Next lesson: {nextLesson.title}
          </Link>
        </p>
      )}

      <ResultsCode session={session} onReset={() => save(null)} tester={tester} />
    </div>
  );
}

type NewEvent = ProtoEvent extends infer E ? (E extends ProtoEvent ? Omit<E, "t"> : never) : never;
type Log = (e: NewEvent) => void;
type StepProps = { lesson: ProtoLesson; session: ProtoSession; log: Log };

function armItem(lesson: ProtoLesson): Explore2RItem {
  return { kind: "explore2r", name: "grabby", title: "Grabby, seen from above", caption: "", lengths: lesson.lengths, start: [rad(20), rad(40)], speed: 1, truncated: false };
}

function Touch({ lesson, session, log }: StepProps) {
  const item = useMemo(() => armItem(lesson), [lesson]);
  const arm = { l1: lesson.lengths[0], l2: lesson.lengths[1] };
  const reached = new Set(session.events.flatMap((e) => (e.k === "goal" ? [e.id] : [])));
  const reachedRef = useRef(reached);
  useEffect(() => {
    reachedRef.current = new Set(session.events.flatMap((e) => (e.k === "goal" ? [e.id] : [])));
  }, [session.events]);
  const onPose = (q: V2) => {
    const { tip } = fk(arm, q);
    for (const g of lesson.touch.goals) {
      if (reachedRef.current.has(g.id)) continue;
      if (Math.hypot(tip[0] - g.tip[0], tip[1] - g.tip[1]) <= lesson.touch.tolerance) {
        reachedRef.current.add(g.id);
        log({ k: "goal", id: g.id });
      }
    }
  };
  const goals: Arm2RGoal[] = lesson.touch.goals.map((g, i) => ({ id: g.id, at: g.tip, label: `Goal ${i + 1}`, reached: reached.has(g.id) }));
  return (
    <div>
      <p className="text-slate-200">{lesson.touch.prompt}</p>
      <ol className="mt-3 space-y-1 text-sm">
        {lesson.touch.goals.map((g, i) => (
          <li key={g.id} data-testid={`proto-goal-${g.id}`} data-reached={reached.has(g.id) ? "" : undefined} className={reached.has(g.id) ? "text-pass" : "text-slate-200"}>
            {reached.has(g.id) ? "✓" : "○"} Goal {i + 1}: {g.text}
          </li>
        ))}
      </ol>
      <div className="mt-4">
        <Arm2RExplorer item={item} mode="position" goals={goals} onPose={onPose} />
      </div>
      {reached.size === lesson.touch.goals.length && <p className="mt-3 text-sm text-pass">{lesson.touch.goals.length === 2 ? "Both goals done." : "All goals done."} You already know more than you think: keep it in mind for the next step.</p>}
    </div>
  );
}

function Predict({ lesson, session, log }: StepProps) {
  const item = useMemo(() => armItem(lesson), [lesson]);
  const firstPick = new Map<string, number>();
  for (const e of session.events) if (e.k === "predict" && !firstPick.has(e.id)) firstPick.set(e.id, e.picked);
  const current = lesson.predict.questions.find((q) => !firstPick.has(q.id));
  const lastAnswered = [...lesson.predict.questions].reverse().find((q) => firstPick.has(q.id));
  const [pose, setPose] = useState<V2 | undefined>(lastAnswered ? [rad(lastAnswered.q[0]), rad(lastAnswered.q[1])] : undefined);
  return (
    <div>
      <p className="text-slate-200">{lesson.predict.prompt}</p>
      <ol className="mt-4 space-y-4">
        {lesson.predict.questions.map((q, i) => {
          const picked = firstPick.get(q.id);
          if (picked === undefined && q !== current) return null;
          return (
            <li key={q.id} className="rounded-lg border border-rule p-3" data-testid={`proto-predict-${q.id}`}>
              <p className="font-semibold text-slate-100">
                {i + 1}. {q.ask}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {q.choices.map((c, ci) => (
                  <button
                    key={c}
                    type="button"
                    disabled={picked !== undefined}
                    data-testid={`proto-predict-${q.id}-${ci}`}
                    onClick={() => {
                      log({ k: "predict", id: q.id, picked: ci, right: ci === q.answer });
                      setPose([rad(q.q[0]), rad(q.q[1])]);
                    }}
                    className={`${btn} num ${picked === ci ? (ci === q.answer ? "border-pass" : "border-fail") : picked !== undefined && ci === q.answer ? "border-pass" : ""}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              {picked !== undefined && (
                <p className="mt-2 text-sm text-slate-300" role="status">
                  <span className={picked === q.answer ? "font-semibold text-pass" : "font-semibold text-fail"}>{picked === q.answer ? "Right. " : `Not quite: it is ${q.choices[q.answer]}. `}</span>
                  {q.explain}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      <div className="mt-4">
        <Arm2RExplorer item={item} mode="position" pose={pose} />
      </div>
    </div>
  );
}

function Explain({ lesson, session, log }: StepProps) {
  const lastDepth = [...session.events].reverse().find((e): e is Extract<ProtoEvent, { k: "depth" }> => e.k === "depth");
  const [depth, setDepth] = useState<Depth>(lastDepth?.depth ?? defaultDials(session.group).depth);
  const [primer, setPrimer] = useState(false);
  return (
    <div>
      <fieldset>
        <legend className="text-sm text-slate-300">How deep do you want to go? Change it any time.</legend>
        <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="How deep the explanation goes" onKeyDown={onRadioGroupKeyDown}>
          {DEPTHS.map((d, i) => (
            <button
              key={d.id}
              type="button"
              role="radio"
              aria-checked={depth === d.id}
              tabIndex={radioTabIndex(i, DEPTHS.findIndex((x) => x.id === depth))}
              data-testid={`proto-depth-${d.id}`}
              onClick={() => {
                setDepth(d.id);
                log({ k: "depth", depth: d.id });
              }}
              className={`${btn} ${depth === d.id ? "border-signal bg-signal/10" : ""}`}
            >
              <span className="font-semibold">{d.label}</span> <span className="text-slate-400">· {d.hint}</span>
            </button>
          ))}
        </div>
      </fieldset>
      {lesson.explainer && depth !== "idea" && (
        <div className="mt-4">
          {lesson.explainer === "fk" ? (
            <FkMathExplainer lengths={lesson.lengths} onStep={(step) => log({ k: "explainer", step })} />
          ) : lesson.explainer === "ik" ? (
            <IkMathExplainer lengths={lesson.lengths} onStep={(step) => log({ k: "explainer", step })} />
          ) : (
            <LineMathExplainer lengths={lesson.lengths} onStep={(step) => log({ k: "explainer", step })} />
          )}
        </div>
      )}
      <div className="mt-4 text-slate-200" data-testid="proto-explain-body">
        <Markdown text={lesson.explain[depth]} />
      </div>
      <div className="mt-4">
        <button
          type="button"
          className={btn}
          aria-expanded={primer}
          data-testid="proto-primer"
          onClick={() => {
            if (!primer) log({ k: "primer" });
            setPrimer(!primer);
          }}
        >
          {primer ? "Hide" : lesson.primerLabel}
        </button>
        {primer && (
          <div className="mt-3 rounded-lg border border-rule p-3 text-slate-200">
            <Markdown text={lesson.explain.primer} />
          </div>
        )}
      </div>
    </div>
  );
}

type CodeState = Record<Task, string>;
function Code({ lesson, session, log, code, setCode }: StepProps & { code: CodeState; setCode: React.Dispatch<React.SetStateAction<CodeState>> }) {
  const lastTask = [...session.events].reverse().find((e): e is Extract<ProtoEvent, { k: "task" }> => e.k === "task");
  const [task, setTask] = useState<Task>(lastTask?.task ?? defaultDials(session.group).task);
  const total = listChecks(lesson.tests).length;

  const runnerRef = useRef<PythonRunner | null>(null);
  const [python, setPython] = useState<"loading" | "ready" | "failed">("loading");
  const [progress, setProgress] = useState<LoadProgress | null>(null);
  useEffect(() => {
    const runner = new PythonRunner();
    runner.onProgress = setProgress;
    runnerRef.current = runner;
    runner.warmUp().then(
      () => setPython("ready"),
      () => setPython("failed"),
    );
    return () => runner.dispose();
  }, []);
  const loadPython = useCallback(() => {
    setPython("loading");
    setProgress(null);
    runnerRef.current?.warmUp().then(
      () => setPython("ready"),
      () => setPython("failed"),
    );
  }, []);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);

  const run = useCallback(async () => {
    const runner = runnerRef.current;
    if (!runner || running) return;
    setRunning(true);
    const files = { ...lesson.code.tasks[task].starter, [lesson.code.file]: code[task] };
    const res = await runner.run(files, lesson.tests);
    setResult(res);
    setRunning(false);
    if (res.error) {
      loadPython();
      return;
    }
    log({ k: "run", passed: res.results.filter((r) => r.status === "pass").length, total });
    if (res.passed) log({ k: "solved", task });
  }, [running, lesson, task, code, log, total, loadPython]);

  const view = loadingView(progress);
  return (
    <div>
      <fieldset>
        <legend className="text-sm text-slate-300">How big a job do you want? Change it any time.</legend>
        <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="How big the job is" onKeyDown={onRadioGroupKeyDown}>
          {TASKS.map((t, i) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={task === t}
              tabIndex={radioTabIndex(i, TASKS.indexOf(task))}
              data-testid={`proto-task-${t}`}
              onClick={() => {
                if (t === task) return;
                setTask(t);
                setResult(null);
                log({ k: "task", task: t });
              }}
              className={`${btn} ${task === t ? "border-signal bg-signal/10" : ""}`}
            >
              {lesson.code.tasks[t].label}
            </button>
          ))}
        </div>
      </fieldset>
      <p className="mt-3 text-slate-200" data-testid="proto-brief">
        {lesson.code.tasks[task].brief}
      </p>
      <p className="mt-1 text-xs text-slate-400">
        File: <code>{lesson.code.file}</code>. The checks draw Grabby where your code puts it, next to where it should be.
      </p>
      <div className="mt-3 h-80 overflow-hidden rounded-lg border border-rule">
        <CodeEditor
          path={`proto/${task}/${lesson.code.file}`}
          value={code[task]}
          readOnly={false}
          // Render at once: the editor writes `value` back into itself, so a late render erases newer letters.
          onChange={(v) => flushSync(() => setCode((c) => ({ ...c, [task]: v })))}
          onRun={run}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className={btnMain} onClick={run} disabled={python !== "ready" || running} data-testid="proto-run">
          {running ? "Running…" : "Run the checks"}
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => {
            setCode((c) => ({ ...c, [task]: lesson.code.tasks[task].starter[lesson.code.file] }));
            setResult(null);
          }}
        >
          Start this task again
        </button>
        {python === "loading" && (
          <span className="text-xs text-slate-400" role="status">
            {view.label}… {view.percent}%
          </span>
        )}
        {python === "failed" && (
          <span className="text-sm text-fail" role="alert">
            Python did not finish downloading.{" "}
            <button type="button" className="font-semibold text-ink underline underline-offset-4" onClick={loadPython} data-testid="proto-python-retry">
              Try again
            </button>
          </span>
        )}
      </div>
      <div className="mt-4" data-testid="proto-results">
        <TestResults result={result} running={running} total={total} />
      </div>
      {result?.viz && result.viz.length > 0 && (
        <div className="mt-4">
          <LabViewer items={result.viz} heading="Where your code puts Grabby's hand" layout="wide" />
        </div>
      )}
    </div>
  );
}

// For now every learner can take Recall right after Code, so the whole lesson can be seen in one
// sitting. Set to false to bring back the two-day wait (spaced recall, the point of the step).
const RECALL_OPEN_NOW = true;

function Recall({ lesson, session, log, tester }: StepProps & { tester: boolean }) {
  const [now] = useState(() => Date.now());
  const due = recallDueAt(session, lesson.recall.delayDays);
  const answered = new Map<string, Extract<ProtoEvent, { k: "recall" }>>();
  for (const e of session.events) if (e.k === "recall" && !answered.has(e.id)) answered.set(e.id, e);

  if (due === null) return <p className="text-slate-200">Recall opens once every check in the Code step is green.</p>;
  if (!recallOpen(session, lesson.recall.delayDays, now, tester || RECALL_OPEN_NOW)) {
    return (
      <p className="text-slate-200" data-testid="proto-recall-wait">
        Recall opens on <strong>{new Date(due).toLocaleString(undefined, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })}</strong>. Come
        back to this page then, in this browser. Please don&apos;t look anything up before you do: the point is to see what stuck.
      </p>
    );
  }
  return (
    <div>
      <p className="text-slate-200">{lesson.recall.intro}</p>
      <ol className="mt-4 space-y-4">
        {lesson.recall.questions.map((q, i) => (
          <RecallQuestion key={q.id} n={i + 1} q={q} done={answered.get(q.id)} onAnswer={(right, unsure) => log({ k: "recall", id: q.id, right, unsure })} />
        ))}
      </ol>
      {answered.size === lesson.recall.questions.length && (
        <p className="mt-4 font-semibold text-pass" data-testid="proto-recall-done">
          {tester ? "All done. Thank you! Copy your results code below and send it back." : "All done. That idea is yours now."}
        </p>
      )}
    </div>
  );
}

function RecallQuestion({ n, q, done, onAnswer }: { n: number; q: ProtoLesson["recall"]["questions"][number]; done?: { right: boolean; unsure: boolean }; onAnswer: (right: boolean, unsure: boolean) => void }) {
  const [text, setText] = useState("");
  return (
    <li className="rounded-lg border border-rule p-3" data-testid={`proto-recall-${q.id}`}>
      <p className="font-semibold text-slate-100">
        {n}. <Markdown text={q.ask} className="inline" />
      </p>
      {done ? (
        <p className="mt-2 text-sm text-slate-300" role="status">
          {done.unsure ? "Marked as not sure." : done.right ? "Right." : "Not quite."}{" "}
          {!done.right && <>The answer: {q.kind === "number" ? <span className="num">{q.answer}</span> : q.choices[q.answer]}.</>}
        </p>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {q.kind === "choice" ? (
            q.choices.map((c, ci) => (
              <button key={c} type="button" className={`${btn} text-left`} onClick={() => onAnswer(ci === q.answer, false)} data-testid={`proto-recall-${q.id}-${ci}`}>
                {c}
              </button>
            ))
          ) : (
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const v = parseNumber(text);
                if (v !== null) onAnswer(Math.abs(v - q.answer) <= 0.01, false);
              }}
            >
              <input
                value={text}
                onChange={(e) => setText(e.currentTarget.value)}
                inputMode="decimal"
                aria-label={`Answer to question ${n}`}
                data-testid={`proto-recall-${q.id}-input`}
                className="num w-28 rounded border border-slate-600 bg-transparent px-2 py-1 text-slate-100"
              />
              <button type="submit" className={btn} disabled={parseNumber(text) === null}>
                Check
              </button>
            </form>
          )}
          <button type="button" className={`${btn} text-slate-300`} onClick={() => onAnswer(false, true)} data-testid={`proto-recall-${q.id}-unsure`}>
            Not sure
          </button>
        </div>
      )}
    </li>
  );
}

function ResultsCode({ session, onReset, tester }: { session: ProtoSession; onReset: () => void; tester: boolean }) {
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  if (!tester)
    return (
      <div className="mt-10">
        <button type="button" className={`${btn} text-slate-300`} onClick={() => (confirmReset ? onReset() : setConfirmReset(true))} data-testid="proto-reset">
          {confirmReset ? "Really start over? This deletes your progress" : "Start this lesson over"}
        </button>
      </div>
    );
  const code = encodeSession(session);
  return (
    <details className="mt-10 rounded-lg border border-rule p-3 text-sm" data-testid="proto-results-code">
      <summary className="cursor-pointer font-semibold text-slate-100">My results code</summary>
      <p className="mt-2 text-slate-300">
        Copy this and send it to the person who invited you, once today and once after Recall. It holds your nickname, your group, what you clicked and when. It never holds
        the code you typed.
      </p>
      <textarea readOnly value={code} rows={3} className="num mt-2 w-full rounded border border-slate-600 bg-transparent p-2 text-xs text-slate-200" data-testid="proto-code" onFocus={(e) => e.currentTarget.select()} />
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          className={btn}
          onClick={() => {
            navigator.clipboard?.writeText(code).then(
              () => setCopied(true),
              () => setCopied(false),
            );
          }}
        >
          {copied ? "Copied" : "Copy my results"}
        </button>
        <button type="button" className={`${btn} text-slate-300`} onClick={() => (confirmReset ? onReset() : setConfirmReset(true))} data-testid="proto-reset">
          {confirmReset ? "Really start over? This deletes your progress" : "Start over"}
        </button>
      </div>
    </details>
  );
}
