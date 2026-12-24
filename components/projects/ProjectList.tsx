"use client";
// The projects in road order, each with whether this learner has finished it.
import Link from "next/link";
import type { ProjectLink } from "@/lib/projects/load";
import { parseSavedProject, projectKey, readKey } from "@/lib/projects/saved";
import { useIsClient } from "@/lib/useIsClient";

export default function ProjectList({ projects }: { projects: (ProjectLink & { subject: string })[] }) {
  const isClient = useIsClient();
  return (
    <ol className="mt-8 divide-y divide-rule border-y border-rule" data-testid="projects">
      {projects.map((p) => {
        const saved = isClient ? parseSavedProject(readKey(projectKey(p.id))) : null;
        return (
          <li key={p.id} className="py-4">
            <h2 className="font-display text-xl font-bold">
              <Link href={`/build/${p.id}/`} className="text-ink underline decoration-signal decoration-2 underline-offset-4">
                {p.title}
              </Link>
            </h2>
            <p className="mt-1 max-w-prose text-slate-200">{p.goal}</p>
            <p className="mt-1 text-sm text-slate-300">
              {p.subject}. About {p.minutes} minutes.
              {saved && <span className={saved.solved ? "font-semibold text-pass" : "font-semibold text-ink"}> {saved.solved ? "Done." : "Started."}</span>}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
