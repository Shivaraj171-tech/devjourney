"use client";
// Skill tree: every concept in the roadmap, in order, one row per floor. The row's dots are its
// skills, filled once learned. The floor you are on starts unfolded; any other opens on a press.
// The lesson stays available to read or re-read any time.
import Link from "next/link";
import { useState } from "react";
import Markdown from "./Markdown";
import { conceptLabel } from "@/lib/content/concepts";
import { ticketProgress, useProgress } from "@/lib/progress/store";
import { useIsClient } from "@/lib/useIsClient";
import Icon from "@/components/icons/Icon";

export type Skill = {
  ticketId: string;
  ticketTitle: string;
  seasonTitle: string;
  concept: string;
  lesson: string | null;
};

export default function SkillTree({ skills, arms }: { skills: Skill[]; arms: Skill[] }) {
  const progress = useProgress();
  const isClient = useIsClient();
  const all = [...skills, ...arms];
  const learned = isClient ? all.filter((s) => ticketProgress(progress, s.ticketId).solved).length : 0;
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-10">
      <h1 className="text-3xl font-bold text-white">Skill tree</h1>
      <p className="mt-2 max-w-prose text-slate-300">
        Every ticket teaches exactly one new idea. Here&apos;s everything you&apos;ve learned so far ({learned}/{all.length}),
        with the lessons to re-read whenever you like. Jump to <a href="#robot-arms" className="text-ink underline underline-offset-4">robot arms</a>.
      </p>
      <Groups skills={skills} name={(title, floor) => `Floor ${floor}: ${title}`} id="floor" testId="skill-tree" />
      <h2 id="robot-arms" className="mt-12 scroll-mt-20 text-2xl font-bold text-white">
        Robot arms and their maths
      </h2>
      <Groups skills={arms} name={(title) => title} id="arms" level={3} testId="skill-tree-arms" />
    </div>
  );
}

/** One list per floor, numbered across all of them. */
function Groups({ skills, name, id, level = 2, testId }: { skills: Skill[]; name: (title: string, floor: number) => string; id: string; level?: 2 | 3; testId: string }) {
  const progress = useProgress();
  const isClient = useIsClient();
  const [open, setOpen] = useState<string | null>(null);
  const [unfoldedBy, setUnfolded] = useState<Record<string, boolean>>({});
  const H = level === 2 ? "h2" : "h3";
  // Grouped by floor (season), numbered across the whole roadmap.
  const groups: { title: string; items: { skill: Skill; n: number }[] }[] = [];
  skills.forEach((skill, i) => {
    const last = groups[groups.length - 1];
    if (last?.title === skill.seasonTitle) last.items.push({ skill, n: i + 1 });
    else groups.push({ title: skill.seasonTitle, items: [{ skill, n: i + 1 }] });
  });

  const isLearned = (s: Skill) => isClient && ticketProgress(progress, s.ticketId).solved;
  const started = groups.findLastIndex((g) => g.items.some(({ skill }) => isLearned(skill)));
  const hereOn = groups.findIndex((g, i) => i >= Math.max(0, started) && g.items.some(({ skill }) => !isLearned(skill)));

  return (
    <div className="mt-6 divide-y divide-rule border-y border-rule" data-testid={testId}>
      {groups.map((g, floor) => {
        const groupDone = g.items.filter(({ skill }) => isLearned(skill)).length;
        const headId = `skills-${id}-${floor + 1}`;
        const unfolded = unfoldedBy[g.title] ?? floor === hereOn;
        return (
          <section key={g.title} aria-labelledby={headId}>
            <H id={headId}>
              <button
                type="button"
                aria-expanded={unfolded}
                aria-controls={`${headId}-list`}
                onClick={() => setUnfolded((m) => ({ ...m, [g.title]: !unfolded }))}
                className="flex w-full flex-wrap items-center gap-x-4 gap-y-1.5 rounded-md py-3.5 text-left hover:bg-panel sm:px-2"
              >
                <span className="min-w-0 flex-1 basis-60 text-lg font-bold text-ink">
                  <span aria-hidden className="chevron mr-1 text-slate-300" /> {name(g.title, floor + 1)}
                </span>
                <span aria-hidden className="flex gap-1.5">
                  {g.items.map(({ skill }) => (
                    <span key={skill.ticketId} className={`h-2.5 w-2.5 rounded-full ${isLearned(skill) ? "bg-pass" : "border border-slate-600"}`} />
                  ))}
                </span>
                <span className="num text-sm font-normal text-slate-300 sm:w-28 sm:text-right">
                  {groupDone}/{g.items.length} learned
                </span>
              </button>
            </H>
            <ol id={`${headId}-list`} hidden={!unfolded} className="grid gap-x-10 pb-5 sm:px-2 md:grid-cols-2">
              {unfolded &&
                g.items.map(({ skill: s, n }) => {
                  const done = isLearned(s);
                  const isOpen = open === s.ticketId;
                  return (
                    <li key={s.ticketId} className={`flex gap-3 border-t border-rule py-3 ${isOpen ? "md:col-span-2" : ""}`}>
                      <span className="num w-7 shrink-0 text-right text-slate-300">{n}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="font-semibold text-ink">{conceptLabel(s.concept)}</span>
                          {done && (
                            <span className="shrink-0 text-sm text-pass">
                              <Icon name="check" className="mr-1" />
                              Learned
                            </span>
                          )}
                        </div>
                        <Link href={`/ticket/${s.ticketId}`} className="mt-0.5 inline-block min-h-6 text-sm text-slate-300 underline decoration-slate-600 underline-offset-4 hover:text-ink">
                          <span className="sr-only">Ticket: </span>
                          {s.ticketTitle}
                        </Link>
                        {s.lesson && (
                          <div>
                            <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : s.ticketId)} className="min-h-8 py-1 text-sm font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4">
                              {isOpen ? "Hide lesson" : done ? "Re-read the lesson" : "Read the lesson"}
                            </button>
                          </div>
                        )}
                        {isOpen && s.lesson && <Markdown text={s.lesson} className="mt-3 max-w-prose text-slate-200" />}
                      </div>
                    </li>
                  );
                })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
